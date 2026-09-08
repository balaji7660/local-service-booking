package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppCoinWalletDto {
    private Long id;
    private Long customerId;
    private Integer availableCoins;
    private Integer lifetimeEarned;
    private Integer usedCoins;
    private List<CoinTransactionDto> recentTransactions;
}
