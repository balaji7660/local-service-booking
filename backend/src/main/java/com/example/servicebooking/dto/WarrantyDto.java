package com.example.servicebooking.dto;

import com.example.servicebooking.entity.WarrantyStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WarrantyDto {
    private Long id;
    private Long bookingId;
    private String serviceName;
    private Long customerId;
    private String customerName;
    private Long providerId;
    private String providerBusinessName;
    private Integer warrantyPeriodDays;
    private LocalDate validUntil;
    private WarrantyStatus status;
    private Boolean isClaimEligible;
    private LocalDateTime createdAt;
}
