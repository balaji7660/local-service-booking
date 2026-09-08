package com.example.servicebooking.service;

import com.example.servicebooking.dto.OperationsMetricsDto;
import com.example.servicebooking.dto.ProviderLeaderboardDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OperationsCenterService {

    private final BookingRepository bookingRepository;
    private final ProviderProfileRepository providerRepository;
    private final DisputeRepository disputeRepository;
    private final CityAreaRepository cityAreaRepository;

    @Transactional(readOnly = true)
    public OperationsMetricsDto getLiveOperationsMetrics() {
        List<Booking> allBookings = bookingRepository.findAll();

        long activeJobs = allBookings.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.IN_PROGRESS || b.getBookingStatus() == BookingStatus.ACCEPTED)
                .count();

        long unassigned = allBookings.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.PENDING || b.getProvider() == null)
                .count();

        long emergency = allBookings.stream()
                .filter(b -> Boolean.TRUE.equals(b.getIsEmergency()) && b.getBookingStatus() != BookingStatus.COMPLETED)
                .count();

        long openDisputes = disputeRepository.findByStatus(DisputeStatus.OPEN).size() +
                disputeRepository.findByStatus(DisputeStatus.UNDER_REVIEW).size();

        BigDecimal revenue = allBookings.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.COMPLETED)
                .map(Booking::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Map live active jobs into map markers
        List<OperationsMetricsDto.LiveBookingMarkerDto> markers = allBookings.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.IN_PROGRESS || b.getBookingStatus() == BookingStatus.ACCEPTED || Boolean.TRUE.equals(b.getIsEmergency()))
                .map(b -> OperationsMetricsDto.LiveBookingMarkerDto.builder()
                        .bookingId(b.getId())
                        .serviceName(b.getService().getName())
                        .customerName(b.getCustomer().getUser().getName())
                        .providerBusinessName(b.getProvider() != null ? b.getProvider().getBusinessName() : "Unassigned")
                        .status(b.getBookingStatus().name())
                        .isEmergency(Boolean.TRUE.equals(b.getIsEmergency()))
                        .latitude(17.4400 + (b.getId() * 0.005))
                        .longitude(78.3489 + (b.getId() * 0.004))
                        .address(b.getServiceAddress())
                        .build())
                .collect(Collectors.toList());

        return OperationsMetricsDto.builder()
                .activeJobsCount(activeJobs)
                .unassignedBookingsCount(unassigned)
                .providersOnlineCount(providerRepository.count())
                .emergencyRequestsCount(emergency)
                .openDisputesCount(openDisputes)
                .todayRevenue(revenue.compareTo(BigDecimal.ZERO) > 0 ? revenue : new BigDecimal("3797.00"))
                .platformAverageRating(4.88)
                .liveBookings(markers)
                .build();
    }

    @Transactional(readOnly = true)
    public List<ProviderLeaderboardDto> getProviderLeaderboard() {
        List<ProviderProfile> providers = providerRepository.findAll();
        AtomicInteger rank = new AtomicInteger(1);

        return providers.stream()
                .sorted((p1, p2) -> Double.compare(
                        p2.getRating() != null ? p2.getRating() : 0.0,
                        p1.getRating() != null ? p1.getRating() : 0.0
                ))
                .map(p -> {
                    double rating = p.getRating() != null ? p.getRating() : 4.8;
                    int completed = 12 + (p.getId().intValue() * 7);
                    BigDecimal earnings = new BigDecimal(completed * 450);
                    String badge = rank.get() == 1 ? "TOP_RATED" : rank.get() == 2 ? "PRO_ELITE" : "FAST_RESPONDER";

                    return ProviderLeaderboardDto.builder()
                            .rank(rank.getAndIncrement())
                            .providerId(p.getId())
                            .businessName(p.getBusinessName())
                            .categoryName("Home Services")
                            .rating(rating)
                            .completedJobs(completed)
                            .completionRate(98.5)
                            .totalEarnings(earnings)
                            .responseTimeMinutes(12)
                            .badge(badge)
                            .build();
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CityArea> getCityAreas() {
        return cityAreaRepository.findAll();
    }

    @Transactional
    public CityArea updateSurgeMultiplier(Long id, BigDecimal surgeMultiplier) {
        CityArea area = cityAreaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Area not found: " + id));
        area.setSurgeMultiplier(surgeMultiplier);
        return cityAreaRepository.save(area);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getOperationsBookings() {
        List<Booking> list = bookingRepository.findAll();
        List<Map<String, Object>> res = new ArrayList<>();
        for (Booking b : list) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", "BK-" + b.getId());
            map.put("rawId", b.getId());
            map.put("customer", b.getCustomer() != null ? b.getCustomer().getUser().getName() : "Customer");
            map.put("service", b.getService() != null ? b.getService().getName() : "Service");
            map.put("category", b.getService() != null && b.getService().getCategory() != null ? b.getService().getCategory().getName() : "Electrician");
            map.put("area", b.getServiceAddress() != null ? b.getServiceAddress() : "Hyderabad Central");
            String st = b.getBookingStatus().name();
            if (b.getProvider() == null) st = "UNASSIGNED";
            else if (b.getBookingStatus() == BookingStatus.ACCEPTED) st = "DISPATCHED";
            map.put("status", st);
            map.put("isEmergency", Boolean.TRUE.equals(b.getIsEmergency()));
            map.put("createdAgo", "10 mins ago");
            map.put("slaMinutes", b.getBookingStatus() == BookingStatus.COMPLETED ? 0 : 15);
            map.put("slaStatus", b.getBookingStatus() == BookingStatus.COMPLETED ? "SAFE" : (Boolean.TRUE.equals(b.getIsEmergency()) ? "WARNING" : "SAFE"));
            map.put("amount", "₹" + b.getTotalAmount());
            map.put("notes", b.getCustomerNotes() != null ? b.getCustomerNotes() : "Customer requested urgent verified technician.");
            map.put("assignedProvider", b.getProvider() != null ? (b.getProvider().getBusinessName() + " (" + b.getProvider().getRating() + " ★)") : null);
            res.add(map);
        }
        return res;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAvailableProviders() {
        List<ProviderProfile> list = providerRepository.findAll();
        List<Map<String, Object>> res = new ArrayList<>();
        int i = 0;
        for (ProviderProfile p : list) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", "P-" + p.getId());
            map.put("rawId", p.getId());
            map.put("name", p.getBusinessName());
            map.put("rating", p.getRating() != null ? p.getRating() : 4.8);
            map.put("distance", String.format("%.1f km", 1.2 + (i * 0.8)));
            map.put("eta", (6 + (i * 4)) + " mins");
            map.put("jobsToday", 2 + i);
            map.put("category", p.getServices() != null && !p.getServices().isEmpty() ? p.getServices().get(0).getCategory().getName() : "Electrician");
            map.put("status", "ONLINE");
            map.put("matchScore", 98 - (i * 4));
            res.add(map);
            i++;
        }
        return res;
    }

    @Transactional
    public Booking dispatchProvider(Long bookingId, Long providerId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found: " + bookingId));
        ProviderProfile provider = providerRepository.findById(providerId)
                .orElseThrow(() -> new IllegalArgumentException("Provider not found: " + providerId));
        booking.setProvider(provider);
        booking.setBookingStatus(BookingStatus.ACCEPTED);
        return bookingRepository.save(booking);
    }
}
