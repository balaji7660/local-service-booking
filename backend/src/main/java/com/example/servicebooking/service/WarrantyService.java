package com.example.servicebooking.service;

import com.example.servicebooking.dto.WarrantyClaimDto;
import com.example.servicebooking.dto.WarrantyDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.WarrantyClaimRepository;
import com.example.servicebooking.repository.WarrantyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WarrantyService {

    private final WarrantyRepository warrantyRepository;
    private final WarrantyClaimRepository claimRepository;
    private final NotificationService notificationService;

    @Transactional
    public Warranty issueWarranty(Booking booking, int warrantyDays) {
        return warrantyRepository.findByBookingId(booking.getId())
                .orElseGet(() -> {
                    Warranty w = Warranty.builder()
                            .booking(booking)
                            .customer(booking.getCustomer())
                            .provider(booking.getProvider())
                            .warrantyPeriodDays(warrantyDays)
                            .validUntil(LocalDate.now().plusDays(warrantyDays))
                            .status(WarrantyStatus.ACTIVE)
                            .build();
                    return warrantyRepository.save(w);
                });
    }

    @Transactional(readOnly = true)
    public List<WarrantyDto> getCustomerWarranties(Long customerId) {
        return warrantyRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::mapWarrantyToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<WarrantyDto> getProviderWarranties(Long providerId) {
        return warrantyRepository.findByProviderIdOrderByCreatedAtDesc(providerId)
                .stream()
                .map(this::mapWarrantyToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public WarrantyClaimDto claimWarranty(Long customerId, Long warrantyId, String issueDescription, String photoProofUrl) {
        Warranty warranty = warrantyRepository.findById(warrantyId)
                .orElseThrow(() -> new ResourceNotFoundException("Warranty not found: " + warrantyId));

        if (!warranty.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("Unauthorized: Warranty belongs to another customer");
        }

        if (warranty.getValidUntil().isBefore(LocalDate.now())) {
            warranty.setStatus(WarrantyStatus.EXPIRED);
            warrantyRepository.save(warranty);
            throw new BadRequestException("Warranty expired on: " + warranty.getValidUntil());
        }

        WarrantyClaim claim = WarrantyClaim.builder()
                .warranty(warranty)
                .issueDescription(issueDescription)
                .photoProofUrl(photoProofUrl)
                .status(WarrantyClaimStatus.SUBMITTED)
                .build();

        claim = claimRepository.save(claim);

        warranty.setStatus(WarrantyStatus.CLAIMED);
        warrantyRepository.save(warranty);

        // Notify provider of warranty claim
        notificationService.createNotification(
                warranty.getProvider().getUser(),
                "Warranty Claim Raised",
                "Customer raised a warranty claim on booking #" + warranty.getBooking().getId() + ": " + issueDescription,
                NotificationType.BOOKING,
                warranty.getBooking().getId()
        );

        return mapClaimToDto(claim);
    }

    @Transactional
    public WarrantyClaimDto updateClaimStatus(Long claimId, WarrantyClaimStatus status, String resolutionNotes) {
        WarrantyClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found: " + claimId));

        claim.setStatus(status);
        if (resolutionNotes != null) {
            claim.setResolutionNotes(resolutionNotes);
        }
        claim = claimRepository.save(claim);

        notificationService.createNotification(
                claim.getWarranty().getCustomer().getUser(),
                "Warranty Claim Update",
                "Status: " + status + (resolutionNotes != null ? " — " + resolutionNotes : ""),
                NotificationType.SYSTEM,
                claim.getWarranty().getBooking().getId()
        );

        return mapClaimToDto(claim);
    }

    private WarrantyDto mapWarrantyToDto(Warranty w) {
        boolean eligible = w.getStatus() == WarrantyStatus.ACTIVE && !w.getValidUntil().isBefore(LocalDate.now());
        return WarrantyDto.builder()
                .id(w.getId())
                .bookingId(w.getBooking().getId())
                .serviceName(w.getBooking().getService().getName())
                .customerId(w.getCustomer().getId())
                .customerName(w.getCustomer().getUser().getName())
                .providerId(w.getProvider().getId())
                .providerBusinessName(w.getProvider().getBusinessName())
                .warrantyPeriodDays(w.getWarrantyPeriodDays())
                .validUntil(w.getValidUntil())
                .status(w.getStatus())
                .isClaimEligible(eligible)
                .createdAt(w.getCreatedAt())
                .build();
    }

    private WarrantyClaimDto mapClaimToDto(WarrantyClaim c) {
        return WarrantyClaimDto.builder()
                .id(c.getId())
                .warrantyId(c.getWarranty().getId())
                .bookingId(c.getWarranty().getBooking().getId())
                .serviceName(c.getWarranty().getBooking().getService().getName())
                .customerName(c.getWarranty().getCustomer().getUser().getName())
                .providerBusinessName(c.getWarranty().getProvider().getBusinessName())
                .issueDescription(c.getIssueDescription())
                .photoProofUrl(c.getPhotoProofUrl())
                .status(c.getStatus())
                .resolutionNotes(c.getResolutionNotes())
                .createdAt(c.getCreatedAt())
                .build();
    }
}
