package com.example.servicebooking.service;

import com.example.servicebooking.dto.BookingRequestDto;
import com.example.servicebooking.dto.BookingResponseDto;
import com.example.servicebooking.dto.PaymentResponseDto;
import com.example.servicebooking.dto.ReviewResponseDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.exception.SlotNotAvailableException;
import com.example.servicebooking.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class BookingService {

    private final BookingRepository bookingRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final ServiceOfferingRepository serviceOfferingRepository;
    private final ProviderAvailabilityRepository availabilityRepository;
    private final PaymentRepository paymentRepository;
    private final NotificationService notificationService;
    private final WalletService walletService;
    private final CoinService coinService;
    private final InvoiceService invoiceService;

    public List<String> getAvailableSlots(Long providerId, LocalDate date, Long serviceId) {
        ProviderProfile provider = providerProfileRepository.findById(providerId)
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found with ID: " + providerId));

        ServiceOffering service = serviceOfferingRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with ID: " + serviceId));

        int durationMinutes = service.getDurationMinutes() != null ? service.getDurationMinutes() : 60;
        DayOfWeek dayOfWeek = date.getDayOfWeek();

        Optional<ProviderAvailability> availOpt = availabilityRepository.findByProviderIdAndDayOfWeek(providerId, dayOfWeek);
        if (availOpt.isEmpty() || !availOpt.get().getActive()) {
            return new ArrayList<>(); // Provider does not work on this day
        }

        ProviderAvailability avail = availOpt.get();
        LocalTime start = avail.getStartTime();
        LocalTime end = avail.getEndTime();

        List<Booking> bookedSlots = bookingRepository.findByProviderIdAndBookingDateOrderByStartTimeAsc(providerId, date);

        List<String> availableSlots = new ArrayList<>();
        LocalTime current = start;

        while (current.plusMinutes(durationMinutes).isBefore(end) || current.plusMinutes(durationMinutes).equals(end)) {
            LocalTime slotEnd = current.plusMinutes(durationMinutes);
            final LocalTime slotStartFinal = current;

            boolean isOverlapping = bookedSlots.stream().anyMatch(b ->
                    b.getBookingStatus() != BookingStatus.CANCELLED &&
                    b.getBookingStatus() != BookingStatus.REJECTED &&
                    b.getStartTime().isBefore(slotEnd) &&
                    b.getEndTime().isAfter(slotStartFinal)
            );

            // If date is today, check if slot is already in the past
            if (date.equals(LocalDate.now()) && current.isBefore(LocalTime.now())) {
                isOverlapping = true;
            }

            if (!isOverlapping) {
                availableSlots.add(current.toString());
            }

            current = current.plusHours(1); // Standard 1-hour interval
        }

        return availableSlots;
    }

    @Transactional
    public BookingResponseDto createBooking(Long customerId, BookingRequestDto dto) {
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        ProviderProfile provider = providerProfileRepository.findById(dto.getProviderId())
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found with ID: " + dto.getProviderId()));

        ServiceOffering service = serviceOfferingRepository.findById(dto.getServiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with ID: " + dto.getServiceId()));

        int duration = service.getDurationMinutes() != null ? service.getDurationMinutes() : 60;
        LocalTime startTime = dto.getStartTime();
        LocalTime endTime = startTime.plusMinutes(duration);

        // Check if provider is available on this day
        DayOfWeek dayOfWeek = dto.getBookingDate().getDayOfWeek();
        Optional<ProviderAvailability> availOpt = availabilityRepository.findByProviderIdAndDayOfWeek(provider.getId(), dayOfWeek);
        if (availOpt.isEmpty() || !availOpt.get().getActive()) {
            throw new BadRequestException("Provider is not available on " + dayOfWeek);
        }

        // Prevent Double Booking
        boolean hasOverlap = bookingRepository.existsOverlappingBooking(provider.getId(), dto.getBookingDate(), startTime, endTime);
        if (hasOverlap) {
            throw new SlotNotAvailableException("Selected time slot " + startTime + " - " + endTime + " is already booked for " + provider.getBusinessName());
        }

        BigDecimal basePrice = service.getPrice();
        BigDecimal emergencyFee = (dto.getIsEmergency() != null && dto.getIsEmergency()) ? new BigDecimal("199.00") : BigDecimal.ZERO;
        
        // Handle Coin Redemption
        int coinsToUse = dto.getCoinsToUse() != null ? dto.getCoinsToUse() : 0;
        int coinsRedeemed = 0;
        BigDecimal coinsDiscount = BigDecimal.ZERO;
        if (coinsToUse > 0) {
            coinsRedeemed = coinService.redeemCoins(customer.getId(), coinsToUse, null, basePrice);
            coinsDiscount = BigDecimal.valueOf(coinsRedeemed);
        }

        BigDecimal calculatedTotal = basePrice.add(emergencyFee).subtract(coinsDiscount);
        if (calculatedTotal.compareTo(BigDecimal.ZERO) < 0) {
            calculatedTotal = BigDecimal.ZERO;
        }

        // Handle Wallet payment if chosen
        boolean isWallet = "WALLET".equalsIgnoreCase(dto.getPaymentMethod());
        if (isWallet) {
            walletService.deductBalance(customer.getId(), calculatedTotal, "Payment for " + service.getName(), "BOOKING-TEMP");
        }

        String genStartOtp = String.format("%04d", new java.util.Random().nextInt(10000));
        String genCompletionOtp = String.format("%04d", new java.util.Random().nextInt(10000));

        Booking booking = Booking.builder()
                .customer(customer)
                .provider(provider)
                .service(service)
                .bookingDate(dto.getBookingDate())
                .startTime(startTime)
                .endTime(endTime)
                .serviceAddress(dto.getServiceAddress())
                .customerNotes(dto.getCustomerNotes())
                .totalAmount(calculatedTotal)
                .isEmergency(dto.getIsEmergency() != null && dto.getIsEmergency())
                .emergencyFee(emergencyFee)
                .coinsUsed(coinsRedeemed)
                .coinsDiscount(coinsDiscount)
                .assignmentType(dto.getAssignmentType() != null ? dto.getAssignmentType() : "MANUAL")
                .bookingStatus(BookingStatus.CONFIRMED) // Auto-confirmed on direct booking
                .paymentStatus(PaymentStatus.PAID) // Mock paid upon booking creation
                .startOtp(genStartOtp)
                .completionOtp(genCompletionOtp)
                .build();

        // Process instant payment record
        Payment payment = Payment.builder()
                .booking(booking)
                .amount(calculatedTotal)
                .paymentMethod(isWallet ? PaymentMethod.MOCK_CARD : (dto.getPaymentMethod() != null ? PaymentMethod.valueOf(dto.getPaymentMethod()) : PaymentMethod.UPI_DEMO))
                .transactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .paymentStatus(PaymentStatus.PAID)
                .build();

        booking.setPayment(payment);
        booking = bookingRepository.save(booking);

        // Generate commercial invoice
        invoiceService.generateOrUpdateInvoice(booking);

        // Notify Provider
        notificationService.createNotification(
                provider.getUser(),
                "New Booking Received! 📅",
                "You have a new booking for " + service.getName() + " on " + dto.getBookingDate() + " at " + startTime,
                NotificationType.BOOKING_CREATED,
                booking.getId()
        );

        // Notify Customer
        notificationService.createNotification(
                customer.getUser(),
                "Booking Confirmed! ✅",
                "Your booking for " + service.getName() + " with " + provider.getBusinessName() + " has been confirmed.",
                NotificationType.BOOKING_ACCEPTED,
                booking.getId()
        );

        return mapToDto(booking);
    }

    public List<BookingResponseDto> getCustomerBookings(Long customerId) {
        return bookingRepository.findByCustomerIdOrderByBookingDateDescStartTimeDesc(customerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<BookingResponseDto> getProviderBookings(Long providerId) {
        return bookingRepository.findByProviderIdOrderByBookingDateDescStartTimeDesc(providerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<BookingResponseDto> getAllBookings() {
        return bookingRepository.findAll().stream()
                .sorted((b1, b2) -> b2.getCreatedAt().compareTo(b1.getCreatedAt()))
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public BookingResponseDto getBookingById(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
        return mapToDto(booking);
    }

    @Transactional
    public BookingResponseDto updateBookingStatus(Long bookingId, BookingStatus newStatus, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));

        booking.setBookingStatus(newStatus);
        booking = bookingRepository.save(booking);

        if (newStatus == BookingStatus.COMPLETED) {
            // Reward Customer with App Loyalty Coins
            coinService.earnCoinsForCompletedBooking(booking.getCustomer().getId(), booking.getId(), booking.getTotalAmount());
            invoiceService.generateOrUpdateInvoice(booking);
        }

        // Notify customer on status update
        String notifMsg = "Your booking status for " + booking.getService().getName() + " has changed to " + newStatus;
        NotificationType notifType = NotificationType.SYSTEM;

        if (newStatus == BookingStatus.ACCEPTED) notifType = NotificationType.BOOKING_ACCEPTED;
        else if (newStatus == BookingStatus.REJECTED) notifType = NotificationType.BOOKING_REJECTED;
        else if (newStatus == BookingStatus.IN_PROGRESS) notifType = NotificationType.SERVICE_STARTED;
        else if (newStatus == BookingStatus.COMPLETED) notifType = NotificationType.SERVICE_COMPLETED;
        else if (newStatus == BookingStatus.CANCELLED) notifType = NotificationType.BOOKING_CANCELLED;

        notificationService.createNotification(
                booking.getCustomer().getUser(),
                "Booking Update: " + newStatus,
                notifMsg,
                notifType,
                booking.getId()
        );

        return mapToDto(booking);
    }

    @Transactional
    public BookingResponseDto cancelBooking(Long bookingId, Long userId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));

        if (booking.getBookingStatus() == BookingStatus.COMPLETED) {
            throw new BadRequestException("Completed bookings cannot be cancelled");
        }

        booking.setBookingStatus(BookingStatus.CANCELLED);
        if (booking.getPayment() != null && booking.getPayment().getPaymentStatus() == PaymentStatus.PAID) {
            booking.getPayment().setPaymentStatus(PaymentStatus.REFUNDED);
            booking.setPaymentStatus(PaymentStatus.REFUNDED);
        }

        // Refund any redeemed app coins
        if (booking.getCoinsUsed() != null && booking.getCoinsUsed() > 0) {
            coinService.refundCoins(booking.getCustomer().getId(), booking.getId(), booking.getCoinsUsed());
        }

        // Refund to wallet
        walletService.creditRefund(
                booking.getCustomer().getId(),
                booking.getTotalAmount(),
                "Cancelled Booking #" + booking.getId(),
                "CANCEL-" + booking.getId()
        );

        booking = bookingRepository.save(booking);

        notificationService.createNotification(
                booking.getProvider().getUser(),
                "Booking Cancelled ⚠️",
                "Booking #" + booking.getId() + " for " + booking.getService().getName() + " was cancelled.",
                NotificationType.BOOKING_CANCELLED,
                booking.getId()
        );

        return mapToDto(booking);
    }

    public BookingResponseDto mapToDto(Booking booking) {
        PaymentResponseDto paymentDto = null;
        if (booking.getPayment() != null) {
            paymentDto = PaymentResponseDto.builder()
                    .id(booking.getPayment().getId())
                    .bookingId(booking.getId())
                    .amount(booking.getPayment().getAmount())
                    .paymentMethod(booking.getPayment().getPaymentMethod())
                    .transactionId(booking.getPayment().getTransactionId())
                    .paymentStatus(booking.getPayment().getPaymentStatus())
                    .paidAt(booking.getPayment().getPaidAt())
                    .build();
        }

        ReviewResponseDto reviewDto = null;
        if (booking.getReview() != null) {
            Review r = booking.getReview();
            reviewDto = ReviewResponseDto.builder()
                    .id(r.getId())
                    .bookingId(booking.getId())
                    .customerId(r.getCustomer().getId())
                    .customerName(r.getCustomer().getUser().getName())
                    .customerAvatarUrl(r.getCustomer().getUser().getAvatarUrl())
                    .providerId(booking.getProvider().getId())
                    .providerBusinessName(booking.getProvider().getBusinessName())
                    .rating(r.getRating())
                    .comment(r.getComment())
                    .providerReply(r.getProviderReply())
                    .createdAt(r.getCreatedAt())
                    .build();
        }

        return BookingResponseDto.builder()
                .id(booking.getId())
                .customerId(booking.getCustomer().getId())
                .customerName(booking.getCustomer().getUser().getName())
                .customerPhone(booking.getCustomer().getUser().getPhone())
                .customerEmail(booking.getCustomer().getUser().getEmail())
                .providerId(booking.getProvider().getId())
                .providerBusinessName(booking.getProvider().getBusinessName())
                .providerPhone(booking.getProvider().getPhone())
                .serviceId(booking.getService().getId())
                .serviceName(booking.getService().getName())
                .categoryName(booking.getService().getCategory().getName())
                .bookingDate(booking.getBookingDate())
                .startTime(booking.getStartTime())
                .endTime(booking.getEndTime())
                .serviceAddress(booking.getServiceAddress())
                .customerNotes(booking.getCustomerNotes())
                .totalAmount(booking.getTotalAmount())
                .isEmergency(booking.getIsEmergency())
                .emergencyFee(booking.getEmergencyFee())
                .coinsUsed(booking.getCoinsUsed())
                .coinsDiscount(booking.getCoinsDiscount())
                .additionalChargesAmount(booking.getAdditionalChargesAmount())
                .assignmentType(booking.getAssignmentType())
                .bookingStatus(booking.getBookingStatus())
                .paymentStatus(booking.getPaymentStatus())
                .payment(paymentDto)
                .review(reviewDto)
                .startOtp(booking.getStartOtp())
                .completionOtp(booking.getCompletionOtp())
                .createdAt(booking.getCreatedAt())
                .updatedAt(booking.getUpdatedAt())
                .build();
    }
}
