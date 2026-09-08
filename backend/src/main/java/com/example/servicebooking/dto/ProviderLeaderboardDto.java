package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProviderLeaderboardDto {
    private Integer rank;
    private Long providerId;
    private String businessName;
    private String categoryName;
    private Double rating;
    private Integer completedJobs;
    private Double completionRate;
    private BigDecimal totalEarnings;
    private Integer responseTimeMinutes;
    private String badge; // 'TOP_RATED', 'PRO_ELITE', 'FAST_RESPONDER', 'VERIFIED'
}
