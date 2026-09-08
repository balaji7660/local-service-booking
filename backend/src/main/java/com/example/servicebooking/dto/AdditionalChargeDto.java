package com.example.servicebooking.dto;

import com.example.servicebooking.entity.AdditionalChargeStatus;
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
public class AdditionalChargeDto {
    private Long id;
    private Long bookingId;
    private BigDecimal amount;
    private String description;
    private String proofImageUrl;
    private AdditionalChargeStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime customerRespondedAt;
}
