package com.example.servicebooking.dto;

import com.example.servicebooking.entity.DisputeStatus;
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
public class DisputeDto {
    private Long id;
    private Long bookingId;
    private Long customerId;
    private String customerName;
    private Long providerId;
    private String providerBusinessName;
    private String subject;
    private String description;
    private DisputeStatus status;
    private String providerResponse;
    private String adminDecision;
    private BigDecimal compensationAmount;
    private Integer awardedCoins;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
