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
public class WalletTransactionDto {
    private Long id;
    private String type; // CREDIT, DEBIT, REFUND, PROMO
    private BigDecimal amount;
    private String description;
    private String referenceId;
    private LocalDateTime timestamp;
}
