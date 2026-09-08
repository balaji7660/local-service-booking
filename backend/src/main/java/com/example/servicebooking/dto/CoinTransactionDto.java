package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CoinTransactionDto {
    private Long id;
    private String type; // EARN, REDEEM, BONUS, REFUND, EXPIRY
    private Integer coins;
    private String description;
    private Long bookingId;
    private LocalDateTime timestamp;
}
