package com.example.servicebooking.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class BookingRequestDto {
    @NotNull(message = "Service ID is required")
    private Long serviceId;

    @NotNull(message = "Provider ID is required")
    private Long providerId;

    @NotNull(message = "Booking date is required")
    @FutureOrPresent(message = "Booking date cannot be in the past")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate bookingDate;

    @NotNull(message = "Start time is required")
    @JsonFormat(pattern = "[HH:mm:ss][HH:mm]")
    private LocalTime startTime;

    @NotBlank(message = "Service address is required")
    private String serviceAddress;

    private String customerNotes;

    private String paymentMethod; // MOCK_CARD, UPI_DEMO, CASH_ON_SERVICE, WALLET

    private Boolean isEmergency;

    private Integer coinsToUse;

    private String couponCode;

    private String assignmentType; // MANUAL or AUTO_ASSIGN
}
