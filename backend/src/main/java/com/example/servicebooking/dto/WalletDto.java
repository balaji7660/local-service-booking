package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WalletDto {
    private Long id;
    private Long customerId;
    private BigDecimal cashBalance;
    private BigDecimal refundBalance;
    private BigDecimal promotionalBalance;
    private BigDecimal totalBalance;
    private String currency;
    private List<WalletTransactionDto> recentTransactions;
}
