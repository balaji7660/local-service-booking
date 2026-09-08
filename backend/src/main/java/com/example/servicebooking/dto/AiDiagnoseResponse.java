package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiDiagnoseResponse {
    private String symptomsAnalyzed;
    private Long suggestedCategoryId;
    private String suggestedCategoryName;
    private Long suggestedServiceId;
    private String suggestedServiceName;
    private BigDecimal estimatedCostMin;
    private BigDecimal estimatedCostMax;
    private Integer estimatedDurationMinutes;
    private String urgencyLevel; // HIGH, MEDIUM, LOW
    private String aiRecommendationSummary;
    private List<ProviderSummaryDto> recommendedProviders;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProviderSummaryDto {
        private Long providerId;
        private String businessName;
        private Double rating;
        private Integer experienceYears;
        private Double distanceKm;
    }
}
