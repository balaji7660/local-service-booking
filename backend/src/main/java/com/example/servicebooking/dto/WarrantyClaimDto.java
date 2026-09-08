package com.example.servicebooking.dto;

import com.example.servicebooking.entity.WarrantyClaimStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WarrantyClaimDto {
    private Long id;
    private Long warrantyId;
    private Long bookingId;
    private String serviceName;
    private String customerName;
    private String providerBusinessName;
    private String issueDescription;
    private String photoProofUrl;
    private WarrantyClaimStatus status;
    private String resolutionNotes;
    private LocalDateTime createdAt;
}
