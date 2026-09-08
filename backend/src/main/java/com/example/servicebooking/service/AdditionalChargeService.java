package com.example.servicebooking.service;

import com.example.servicebooking.dto.AdditionalChargeDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.AdditionalChargeRepository;
import com.example.servicebooking.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdditionalChargeService {

    private final AdditionalChargeRepository additionalChargeRepository;
    private final BookingRepository bookingRepository;
    private final NotificationService notificationService;

    @Transactional
    public AdditionalChargeDto requestCharge(Long bookingId, BigDecimal amount, String description, String proofUrl) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Charge amount must be positive");
        }

        AdditionalCharge charge = AdditionalCharge.builder()
                .booking(booking)
                .amount(amount)
                .description(description)
                .proofImageUrl(proofUrl)
                .status(AdditionalChargeStatus.PENDING_CUSTOMER_APPROVAL)
                .build();
        AdditionalCharge saved = additionalChargeRepository.save(charge);

        // Notify customer for required authorization
        notificationService.createNotification(
                booking.getCustomer().getUser(),
                "Additional Charge Authorization Requested ⚠️",
                "Your technician requested ₹" + amount + " for additional work/materials: " + description + ". Please approve or reject.",
                NotificationType.BOOKING,
                booking.getId()
        );

        return mapToDto(saved);
    }

    @Transactional
    public AdditionalChargeDto respondToCharge(Long chargeId, boolean approve) {
        AdditionalCharge charge = additionalChargeRepository.findById(chargeId)
                .orElseThrow(() -> new ResourceNotFoundException("Additional charge not found: " + chargeId));

        charge.setStatus(approve ? AdditionalChargeStatus.APPROVED : AdditionalChargeStatus.REJECTED);
        charge.setCustomerRespondedAt(LocalDateTime.now());
        additionalChargeRepository.save(charge);

        Booking booking = charge.getBooking();

        if (approve) {
            BigDecimal currentExtra = booking.getAdditionalChargesAmount() != null ? booking.getAdditionalChargesAmount() : BigDecimal.ZERO;
            booking.setAdditionalChargesAmount(currentExtra.add(charge.getAmount()));
            booking.setTotalAmount(booking.getTotalAmount().add(charge.getAmount()));
            bookingRepository.save(booking);

            notificationService.createNotification(
                    booking.getProvider().getUser(),
                    "Additional Charge Approved! ✅",
                    "Customer approved your charge of ₹" + charge.getAmount() + " for Booking #" + booking.getId(),
                    NotificationType.BOOKING,
                    booking.getId()
            );
        } else {
            notificationService.createNotification(
                    booking.getProvider().getUser(),
                    "Additional Charge Declined ❌",
                    "Customer declined the additional charge of ₹" + charge.getAmount() + " for Booking #" + booking.getId(),
                    NotificationType.BOOKING,
                    booking.getId()
            );
        }

        return mapToDto(charge);
    }

    public List<AdditionalChargeDto> getChargesForBooking(Long bookingId) {
        return additionalChargeRepository.findByBookingId(bookingId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private AdditionalChargeDto mapToDto(AdditionalCharge c) {
        return AdditionalChargeDto.builder()
                .id(c.getId())
                .bookingId(c.getBooking().getId())
                .amount(c.getAmount())
                .description(c.getDescription())
                .proofImageUrl(c.getProofImageUrl())
                .status(c.getStatus())
                .createdAt(c.getCreatedAt())
                .customerRespondedAt(c.getCustomerRespondedAt())
                .build();
    }
}
