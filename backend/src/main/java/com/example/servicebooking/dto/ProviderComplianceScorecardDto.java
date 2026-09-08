package com.example.servicebooking.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProviderComplianceScorecardDto {
    private Long providerId;
    private String businessName;
    private Long totalJobsCompleted;
    private Long totalEvidenceSubmitted;
    private Double customerApprovalRate;
    private Double disputeRate;
    private Double reworkRate;
    private Double evidenceComplianceRate;
    private Long missingEvidenceCount;
}
