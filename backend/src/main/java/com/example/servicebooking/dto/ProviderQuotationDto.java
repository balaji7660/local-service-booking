package com.example.servicebooking.dto;

import com.example.servicebooking.entity.QuotationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProviderQuotationDto {
    private Long id;
    private Long requirementId;
    private Long providerId;
    private String providerBusinessName;
    private Double providerRating;
    private BigDecimal serviceCost;
    private BigDecimal materialCost;
    private BigDecimal travelCost;
    private BigDecimal taxAmount;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private LocalDateTime validityUntil;
    private Integer estimatedDurationHours;
    private String notes;
    private QuotationStatus status;
    private LocalDateTime createdAt;
}
