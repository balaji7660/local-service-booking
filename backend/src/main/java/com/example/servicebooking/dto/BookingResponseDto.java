package com.example.servicebooking.dto;

import com.example.servicebooking.entity.BookingStatus;
import com.example.servicebooking.entity.PaymentStatus;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponseDto {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private String customerEmail;
    private Long providerId;
    private String providerBusinessName;
    private String providerPhone;
    private Long serviceId;
    private String serviceName;
    private String categoryName;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate bookingDate;
    @JsonFormat(pattern = "HH:mm")
    private LocalTime startTime;
    @JsonFormat(pattern = "HH:mm")
    private LocalTime endTime;
    private String serviceAddress;
    private String customerNotes;
    private BigDecimal totalAmount;
    private Boolean isEmergency;
    private BigDecimal emergencyFee;
    private Integer coinsUsed;
    private BigDecimal coinsDiscount;
    private BigDecimal additionalChargesAmount;
    private String assignmentType;
    private BookingStatus bookingStatus;
    private PaymentStatus paymentStatus;
    private PaymentResponseDto payment;
    private ReviewResponseDto review;
    private String startOtp;
    private String completionOtp;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
