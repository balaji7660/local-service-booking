package com.example.servicebooking.dto;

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
public class InvoiceDto {
    private Long id;
    private String invoiceNumber;
    private Long bookingId;
    private String serviceName;
    private String customerName;
    private String customerAddress;
    private String providerBusinessName;
    private BigDecimal baseAmount;
    private BigDecimal additionalChargesAmount;
    private BigDecimal emergencyFee;
    private BigDecimal travelFee;
    private BigDecimal couponDiscount;
    private BigDecimal coinsDiscount;
    private BigDecimal platformFee;
    private BigDecimal taxAmount;
    private BigDecimal totalAmount;
    private String paymentMethod;
    private String paymentStatus;
    private LocalDateTime issuedAt;
}
