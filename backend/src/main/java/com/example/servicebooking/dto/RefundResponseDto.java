package com.example.servicebooking.dto;

import com.example.servicebooking.entity.RefundStatus;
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
public class RefundResponseDto {
    private Long id;
    private Long bookingId;
    private Long customerId;
    private String customerName;
    private BigDecimal originalAmount;
    private BigDecimal refundAmount;
    private String reason;
    private RefundStatus status;
    private String destination;
    private String adminNotes;
    private LocalDateTime requestedAt;
    private LocalDateTime updatedAt;
}
