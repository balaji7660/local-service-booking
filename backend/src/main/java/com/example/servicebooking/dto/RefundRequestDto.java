package com.example.servicebooking.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class RefundRequestDto {
    @NotNull(message = "Booking ID is required")
    private Long bookingId;

    @NotNull(message = "Refund amount is required")
    @DecimalMin(value = "1.00", message = "Minimum refund amount is 1.00")
    private BigDecimal amount;

    @NotBlank(message = "Reason is required")
    private String reason;

    private String destination; // WALLET or ORIGINAL_PAYMENT
}
