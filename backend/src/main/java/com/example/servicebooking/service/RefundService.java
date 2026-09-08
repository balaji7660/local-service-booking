package com.example.servicebooking.service;

import com.example.servicebooking.dto.RefundRequestDto;
import com.example.servicebooking.dto.RefundResponseDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.BookingRepository;
import com.example.servicebooking.repository.RefundRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RefundService {

    private final RefundRepository refundRepository;
    private final BookingRepository bookingRepository;
    private final WalletService walletService;
    private final NotificationService notificationService;

    @Transactional
    public RefundResponseDto requestRefund(Long customerId, RefundRequestDto dto) {
        Booking booking = bookingRepository.findById(dto.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + dto.getBookingId()));

        if (dto.getAmount().compareTo(booking.getTotalAmount()) > 0) {
            throw new IllegalArgumentException("Refund amount cannot exceed total booking payment of ₹" + booking.getTotalAmount());
        }

        Refund refund = Refund.builder()
                .booking(booking)
                .customer(booking.getCustomer())
                .originalAmount(booking.getTotalAmount())
                .refundAmount(dto.getAmount())
                .reason(dto.getReason())
                .status(RefundStatus.REQUESTED)
                .destination(dto.getDestination() != null ? dto.getDestination() : "WALLET")
                .build();
        Refund saved = refundRepository.save(refund);

        notificationService.createNotification(
                booking.getCustomer().getUser(),
                "Refund Request Submitted 📋",
                "Your refund request of ₹" + dto.getAmount() + " for Booking #" + booking.getId() + " is under review.",
                NotificationType.PAYMENT,
                booking.getId()
        );

        return mapToDto(saved);
    }

    @Transactional
    public RefundResponseDto approveRefund(Long refundId, BigDecimal approvedAmount, String adminNotes) {
        Refund refund = refundRepository.findById(refundId)
                .orElseThrow(() -> new ResourceNotFoundException("Refund not found: " + refundId));

        BigDecimal finalRefund = approvedAmount != null ? approvedAmount : refund.getRefundAmount();
        refund.setRefundAmount(finalRefund);
        refund.setStatus(RefundStatus.APPROVED);
        refund.setAdminNotes(adminNotes);
        refundRepository.save(refund);

        // Credit to customer wallet
        walletService.creditRefund(
                refund.getCustomer().getId(),
                finalRefund,
                "Approved Refund for Booking #" + refund.getBooking().getId(),
                "REFUND-" + refund.getId()
        );

        refund.setStatus(RefundStatus.REFUNDED);
        refundRepository.save(refund);

        notificationService.createNotification(
                refund.getCustomer().getUser(),
                "Refund Credited to Wallet! 💰",
                "₹" + finalRefund + " has been refunded to your LocalPro wallet for Booking #" + refund.getBooking().getId(),
                NotificationType.PAYMENT,
                refund.getBooking().getId()
        );

        return mapToDto(refund);
    }

    @Transactional
    public RefundResponseDto rejectRefund(Long refundId, String adminReason) {
        Refund refund = refundRepository.findById(refundId)
                .orElseThrow(() -> new ResourceNotFoundException("Refund not found: " + refundId));

        refund.setStatus(RefundStatus.REJECTED);
        refund.setAdminNotes(adminReason);
        refundRepository.save(refund);

        notificationService.createNotification(
                refund.getCustomer().getUser(),
                "Refund Request Declined",
                "Your refund request for Booking #" + refund.getBooking().getId() + " was declined. Reason: " + adminReason,
                NotificationType.PAYMENT,
                refund.getBooking().getId()
        );

        return mapToDto(refund);
    }

    public List<RefundResponseDto> getCustomerRefunds(Long customerId) {
        return refundRepository.findByCustomerId(customerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<RefundResponseDto> getAllRefunds() {
        return refundRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private RefundResponseDto mapToDto(Refund r) {
        return RefundResponseDto.builder()
                .id(r.getId())
                .bookingId(r.getBooking().getId())
                .customerId(r.getCustomer().getId())
                .customerName(r.getCustomer().getUser().getName())
                .originalAmount(r.getOriginalAmount())
                .refundAmount(r.getRefundAmount())
                .reason(r.getReason())
                .status(r.getStatus())
                .destination(r.getDestination())
                .adminNotes(r.getAdminNotes())
                .requestedAt(r.getRequestedAt())
                .updatedAt(r.getUpdatedAt())
                .build();
    }
}
