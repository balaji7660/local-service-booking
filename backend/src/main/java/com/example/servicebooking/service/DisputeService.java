package com.example.servicebooking.service;

import com.example.servicebooking.dto.DisputeDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.BookingRepository;
import com.example.servicebooking.repository.DisputeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DisputeService {

    private final DisputeRepository disputeRepository;
    private final BookingRepository bookingRepository;
    private final WalletService walletService;
    private final CoinService coinService;
    private final NotificationService notificationService;

    @Transactional
    public DisputeDto openDispute(Long customerId, Long bookingId, String subject, String description) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        Dispute dispute = Dispute.builder()
                .booking(booking)
                .customer(booking.getCustomer())
                .provider(booking.getProvider())
                .subject(subject)
                .description(description)
                .status(DisputeStatus.OPEN)
                .build();
        Dispute saved = disputeRepository.save(dispute);

        notificationService.createNotification(
                booking.getProvider().getUser(),
                "Customer Dispute Raised ⚠️",
                "Dispute opened for Booking #" + bookingId + ": " + subject + ". Please review and submit your response.",
                NotificationType.BOOKING,
                bookingId
        );

        return mapToDto(saved);
    }

    @Transactional
    public DisputeDto providerRespond(Long disputeId, String response) {
        Dispute dispute = disputeRepository.findById(disputeId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispute not found: " + disputeId));

        dispute.setProviderResponse(response);
        dispute.setStatus(DisputeStatus.PROVIDER_RESPONSE);
        disputeRepository.save(dispute);

        return mapToDto(dispute);
    }

    @Transactional
    public DisputeDto resolveDispute(Long disputeId, String decision, BigDecimal compensationAmount, Integer coinsAwarded) {
        Dispute dispute = disputeRepository.findById(disputeId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispute not found: " + disputeId));

        dispute.setAdminDecision(decision);
        dispute.setStatus(DisputeStatus.RESOLVED);
        dispute.setCompensationAmount(compensationAmount != null ? compensationAmount : BigDecimal.ZERO);
        dispute.setAwardedCoins(coinsAwarded != null ? coinsAwarded : 0);
        disputeRepository.save(dispute);

        if (compensationAmount != null && compensationAmount.compareTo(BigDecimal.ZERO) > 0) {
            walletService.creditRefund(
                    dispute.getCustomer().getId(),
                    compensationAmount,
                    "Dispute resolution compensation #" + disputeId,
                    "DISPUTE-" + disputeId
            );
        }

        if (coinsAwarded != null && coinsAwarded > 0) {
            AppCoinWallet coinWallet = coinService.getOrCreateCoinWallet(dispute.getCustomer().getId());
            coinWallet.setAvailableCoins(coinWallet.getAvailableCoins() + coinsAwarded);
        }

        notificationService.createNotification(
                dispute.getCustomer().getUser(),
                "Dispute Resolved by Admin 🛡️",
                "Decision for Dispute #" + disputeId + ": " + decision,
                NotificationType.SYSTEM,
                dispute.getBooking().getId()
        );

        return mapToDto(dispute);
    }

    public List<DisputeDto> getCustomerDisputes(Long customerId) {
        return disputeRepository.findByCustomerId(customerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<DisputeDto> getProviderDisputes(Long providerId) {
        return disputeRepository.findByProviderId(providerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<DisputeDto> getAllDisputes() {
        return disputeRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private DisputeDto mapToDto(Dispute d) {
        return DisputeDto.builder()
                .id(d.getId())
                .bookingId(d.getBooking().getId())
                .customerId(d.getCustomer().getId())
                .customerName(d.getCustomer().getUser().getName())
                .providerId(d.getProvider().getId())
                .providerBusinessName(d.getProvider().getBusinessName())
                .subject(d.getSubject())
                .description(d.getDescription())
                .status(d.getStatus())
                .providerResponse(d.getProviderResponse())
                .adminDecision(d.getAdminDecision())
                .compensationAmount(d.getCompensationAmount())
                .awardedCoins(d.getAwardedCoins())
                .createdAt(d.getCreatedAt())
                .updatedAt(d.getUpdatedAt())
                .build();
    }
}
