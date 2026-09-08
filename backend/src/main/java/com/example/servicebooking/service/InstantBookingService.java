package com.example.servicebooking.service;

import com.example.servicebooking.dto.ServiceOfferingDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InstantBookingService {

    private final ProviderProfileRepository providerRepository;
    private final ServiceOfferingRepository serviceRepository;
    private final FlashOfferRepository flashOfferRepository;
    private final BookingRepository bookingRepository;
    private final CustomerProfileRepository customerRepository;
    private final CityAreaRepository cityAreaRepository;
    private final NotificationService notificationService;

    // Price lock cache (token -> LockData)
    private final Map<String, Map<String, Object>> priceLockCache = new ConcurrentHashMap<>();

    // ─── Instant Service ETA & Provider Matching ───────────────────────────

    @Transactional(readOnly = true)
    public Map<String, Object> getInstantMatchEta(Long categoryId, Double userLat, Double userLng) {
        double lat = userLat != null ? userLat : 17.4401;
        double lng = userLng != null ? userLng : 78.3489;

        List<ProviderProfile> availableProviders = providerRepository.findAll().stream()
                .filter(p -> p.getVerificationStatus() == VerificationStatus.VERIFIED)
                .collect(Collectors.toList());

        // Sort by distance
        availableProviders.sort(Comparator.comparingDouble(p -> calculateDistanceKm(lat, lng, p.getLatitude(), p.getLongitude())));

        List<Map<String, Object>> candidates = new ArrayList<>();
        int baseEta = 8;
        for (int i = 0; i < Math.min(4, availableProviders.size()); i++) {
            ProviderProfile p = availableProviders.get(i);
            double dist = calculateDistanceKm(lat, lng, p.getLatitude(), p.getLongitude());
            int etaMin = (int) Math.round(baseEta + (dist * 2.5) + (i * 3));

            Map<String, Object> cand = new LinkedHashMap<>();
            cand.put("providerId", p.getId());
            cand.put("businessName", p.getBusinessName());
            cand.put("rating", p.getRating());
            cand.put("distanceKm", Math.round(dist * 10.0) / 10.0);
            cand.put("etaMinutes", Math.min(etaMin, 35));
            cand.put("statusLabel", i == 0 ? "Arrives in " + Math.min(etaMin, 35) + " min ⚡" : "Available in " + (etaMin + 5) + " min");
            candidates.add(cand);
        }

        int fastestEta = candidates.isEmpty() ? 15 : (Integer) candidates.get(0).get("etaMinutes");

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("categoryId", categoryId);
        result.put("fastestEtaMinutes", fastestEta);
        result.put("etaDisplay", "Arrives in " + fastestEta + " min ⚡");
        result.put("nearbyProvidersCount", candidates.size());
        result.put("candidates", candidates);
        result.put("zoneName", "Gachibowli Tech Corridor");
        return result;
    }

    // ─── Price Lock (5 Minutes) ─────────────────────────────────────────────

    @Transactional
    public Map<String, Object> createPriceLock(Long serviceId, Long customerId, String couponCode, Boolean useCoins) {
        ServiceOffering service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found: " + serviceId));

        BigDecimal originalPrice = service.getPrice();
        BigDecimal surgeMultiplier = new BigDecimal("1.10"); // Dynamic 10% peak demand surge
        BigDecimal surgeAmount = originalPrice.multiply(surgeMultiplier.subtract(BigDecimal.ONE)).setScale(2, RoundingMode.HALF_UP);
        
        BigDecimal discount = BigDecimal.ZERO;
        if ("INSTANT50".equalsIgnoreCase(couponCode)) {
            discount = new BigDecimal("50.00");
        } else if ("SAVE100".equalsIgnoreCase(couponCode)) {
            discount = new BigDecimal("100.00");
        }

        BigDecimal coinDiscount = Boolean.TRUE.equals(useCoins) ? new BigDecimal("25.00") : BigDecimal.ZERO;
        BigDecimal finalPrice = originalPrice.add(surgeAmount).subtract(discount).subtract(coinDiscount).max(BigDecimal.valueOf(99));

        String lockToken = "LOCK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(5);

        Map<String, Object> lockData = new LinkedHashMap<>();
        lockData.put("lockToken", lockToken);
        lockData.put("serviceId", serviceId);
        lockData.put("serviceName", service.getName());
        lockData.put("customerId", customerId);
        lockData.put("basePrice", originalPrice);
        lockData.put("surgeAmount", surgeAmount);
        lockData.put("surgeReason", "High demand in Gachibowli area (+10%)");
        lockData.put("couponDiscount", discount);
        lockData.put("coinDiscount", coinDiscount);
        lockData.put("finalPrice", finalPrice);
        lockData.put("expiresAt", expiresAt.toString());
        lockData.put("ttlSeconds", 300);

        priceLockCache.put(lockToken, lockData);

        return lockData;
    }

    // ─── Flash Service Offers ───────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getActiveFlashOffers() {
        LocalDateTime now = LocalDateTime.now();
        List<FlashOffer> offers = flashOfferRepository.findByActiveTrueAndExpiresAtAfterAndAvailableSlotsGreaterThan(now, 0);

        return offers.stream().map(o -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", o.getId());
            map.put("title", o.getTitle());
            map.put("subtitle", o.getSubtitle());
            map.put("serviceId", o.getService().getId());
            map.put("serviceName", o.getService().getName());
            map.put("originalPrice", o.getOriginalPrice());
            map.put("offerPrice", o.getOfferPrice());
            map.put("discountPercent", Math.round((1.0 - o.getOfferPrice().doubleValue() / o.getOriginalPrice().doubleValue()) * 100));
            map.put("totalSlots", o.getTotalSlots());
            map.put("availableSlots", o.getAvailableSlots());
            map.put("cityZone", o.getCityZone());
            map.put("expiresAt", o.getExpiresAt().toString());
            map.put("secondsRemaining", java.time.Duration.between(now, o.getExpiresAt()).getSeconds());
            return map;
        }).collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> claimFlashOffer(Long flashOfferId, Long customerId) {
        FlashOffer offer = flashOfferRepository.findById(flashOfferId)
                .orElseThrow(() -> new ResourceNotFoundException("Flash offer not found: " + flashOfferId));

        if (!offer.getActive() || offer.getExpiresAt().isBefore(LocalDateTime.now()) || offer.getAvailableSlots() <= 0) {
            throw new BadRequestException("Flash offer expired or sold out!");
        }

        offer.setAvailableSlots(offer.getAvailableSlots() - 1);
        flashOfferRepository.save(offer);

        return createPriceLock(offer.getService().getId(), customerId, "FLASH_DEAL", false);
    }

    // ─── Instant Rebook ─────────────────────────────────────────────────────

    @Transactional
    public Map<String, Object> rebookService(Long customerId, Long previousBookingId) {
        Booking prev = bookingRepository.findById(previousBookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + previousBookingId));

        if (!prev.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("Unauthorized: Booking belongs to another customer");
        }

        Booking newBooking = Booking.builder()
                .customer(prev.getCustomer())
                .provider(prev.getProvider())
                .service(prev.getService())
                .bookingDate(LocalDate.now())
                .startTime(LocalTime.now().plusMinutes(15))
                .endTime(LocalTime.now().plusMinutes(75))
                .serviceAddress(prev.getServiceAddress())
                .customerNotes("Rebooked instant service from previous booking #" + previousBookingId)
                .totalAmount(prev.getTotalAmount())
                .bookingStatus(BookingStatus.CONFIRMED)
                .paymentStatus(PaymentStatus.PENDING)
                .startOtp(String.format("%04d", new Random().nextInt(10000)))
                .completionOtp(String.format("%04d", new Random().nextInt(10000)))
                .build();

        newBooking = bookingRepository.save(newBooking);

        notificationService.createNotification(
                prev.getProvider().getUser(),
                "⚡ Instant Rebook Request",
                "Customer " + prev.getCustomer().getUser().getName() + " has rebooked instant service #" + newBooking.getId() + "!",
                NotificationType.BOOKING,
                newBooking.getId()
        );

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("newBookingId", newBooking.getId());
        result.put("serviceName", newBooking.getService().getName());
        result.put("providerName", newBooking.getProvider().getBusinessName());
        result.put("etaDisplay", "Provider dispatched! ETA 12 min ⚡");
        result.put("status", "CONFIRMED");
        return result;
    }

    // ─── Nearby Hub Capacity Dashboard ──────────────────────────────────────

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getHubCapacities() {
        List<Map<String, Object>> hubs = new ArrayList<>();

        Map<String, Object> h1 = new LinkedHashMap<>();
        h1.put("hubName", "Gachibowli High-Tech Hub");
        h1.put("zone", "Gachibowli");
        h1.put("totalProviders", 24);
        h1.put("activeJobs", 14);
        h1.put("availableCapacity", 10);
        h1.put("etaMinutes", 12);
        h1.put("demandStatus", "HIGH 🔥");

        Map<String, Object> h2 = new LinkedHashMap<>();
        h2.put("hubName", "Madhapur Cyber Hub");
        h2.put("zone", "Madhapur");
        h2.put("totalProviders", 18);
        h2.put("activeJobs", 12);
        h2.put("availableCapacity", 6);
        h2.put("etaMinutes", 15);
        h2.put("demandStatus", "MEDIUM");

        Map<String, Object> h3 = new LinkedHashMap<>();
        h3.put("hubName", "Kukatpally Junction Hub");
        h3.put("zone", "Kukatpally");
        h3.put("totalProviders", 30);
        h3.put("activeJobs", 22);
        h3.put("availableCapacity", 8);
        h3.put("etaMinutes", 10);
        h3.put("demandStatus", "VERY HIGH 🔥🔥");

        hubs.add(h1);
        hubs.add(h2);
        hubs.add(h3);
        return hubs;
    }

    // ─── Haversine Distance Helper ──────────────────────────────────────────

    private double calculateDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        if (lat2 == 0 || lon2 == 0) return 3.5;
        double R = 6371; // Earth radius in km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
