package com.example.servicebooking.service;

import com.example.servicebooking.dto.AppCoinWalletDto;
import com.example.servicebooking.dto.CoinTransactionDto;
import com.example.servicebooking.entity.AppCoinWallet;
import com.example.servicebooking.entity.CoinTransaction;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.AppCoinWalletRepository;
import com.example.servicebooking.repository.CoinTransactionRepository;
import com.example.servicebooking.repository.CustomerProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CoinService {

    private final AppCoinWalletRepository coinWalletRepository;
    private final CoinTransactionRepository coinTransactionRepository;
    private final CustomerProfileRepository customerProfileRepository;

    @Transactional
    public AppCoinWallet getOrCreateCoinWallet(Long customerId) {
        return coinWalletRepository.findByCustomerId(customerId)
                .orElseGet(() -> {
                    CustomerProfile customer = customerProfileRepository.findById(customerId)
                            .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));
                    AppCoinWallet newWallet = AppCoinWallet.builder()
                            .customer(customer)
                            .availableCoins(150) // welcome loyalty coins
                            .lifetimeEarned(150)
                            .usedCoins(0)
                            .build();
                    AppCoinWallet saved = coinWalletRepository.save(newWallet);
                    recordTransaction(saved, "BONUS", 150, "App Launch Welcome Reward", null);
                    return saved;
                });
    }

    public AppCoinWalletDto getCoinWalletDetails(Long customerId) {
        AppCoinWallet wallet = getOrCreateCoinWallet(customerId);
        List<CoinTransactionDto> transactions = coinTransactionRepository.findByCoinWalletIdOrderByTimestampDesc(wallet.getId())
                .stream()
                .map(this::mapTransactionToDto)
                .collect(Collectors.toList());

        return AppCoinWalletDto.builder()
                .id(wallet.getId())
                .customerId(customerId)
                .availableCoins(wallet.getAvailableCoins())
                .lifetimeEarned(wallet.getLifetimeEarned())
                .usedCoins(wallet.getUsedCoins())
                .recentTransactions(transactions)
                .build();
    }

    @Transactional
    public Integer redeemCoins(Long customerId, Integer coinsToRedeem, Long bookingId, BigDecimal bookingAmount) {
        if (coinsToRedeem == null || coinsToRedeem <= 0) return 0;

        AppCoinWallet wallet = getOrCreateCoinWallet(customerId);
        // Business rule: Maximum 20% of booking amount can be covered by coins
        int maxAllowedByPolicy = bookingAmount.multiply(new BigDecimal("0.20")).intValue();
        int effectiveCoins = Math.min(coinsToRedeem, Math.min(wallet.getAvailableCoins(), maxAllowedByPolicy));

        if (effectiveCoins <= 0) return 0;

        wallet.setAvailableCoins(wallet.getAvailableCoins() - effectiveCoins);
        wallet.setUsedCoins(wallet.getUsedCoins() + effectiveCoins);
        coinWalletRepository.save(wallet);

        recordTransaction(wallet, "REDEEM", -effectiveCoins, "Redeemed for Booking #" + bookingId, bookingId);
        return effectiveCoins;
    }

    @Transactional
    public void earnCoinsForCompletedBooking(Long customerId, Long bookingId, BigDecimal amountPaid) {
        if (amountPaid == null || amountPaid.compareTo(BigDecimal.ZERO) <= 0) return;

        // Rule: 5 coins per ₹100 spent (5%)
        int coinsEarned = amountPaid.divide(new BigDecimal("100"), java.math.RoundingMode.DOWN).intValue() * 5;
        if (coinsEarned <= 0) coinsEarned = 5; // minimum 5 coins per booking

        AppCoinWallet wallet = getOrCreateCoinWallet(customerId);
        wallet.setAvailableCoins(wallet.getAvailableCoins() + coinsEarned);
        wallet.setLifetimeEarned(wallet.getLifetimeEarned() + coinsEarned);
        coinWalletRepository.save(wallet);

        recordTransaction(wallet, "EARN", coinsEarned, "Cashback for Booking #" + bookingId, bookingId);
    }

    @Transactional
    public void refundCoins(Long customerId, Long bookingId, Integer coins) {
        if (coins == null || coins <= 0) return;

        AppCoinWallet wallet = getOrCreateCoinWallet(customerId);
        wallet.setAvailableCoins(wallet.getAvailableCoins() + coins);
        wallet.setUsedCoins(Math.max(0, wallet.getUsedCoins() - coins));
        coinWalletRepository.save(wallet);

        recordTransaction(wallet, "REFUND", coins, "Refunded coins for Booking #" + bookingId, bookingId);
    }

    private void recordTransaction(AppCoinWallet wallet, String type, Integer coins, String description, Long bookingId) {
        CoinTransaction tx = CoinTransaction.builder()
                .coinWallet(wallet)
                .type(type)
                .coins(coins)
                .description(description)
                .bookingId(bookingId)
                .build();
        coinTransactionRepository.save(tx);
    }

    private CoinTransactionDto mapTransactionToDto(CoinTransaction tx) {
        return CoinTransactionDto.builder()
                .id(tx.getId())
                .type(tx.getType())
                .coins(tx.getCoins())
                .description(tx.getDescription())
                .bookingId(tx.getBookingId())
                .timestamp(tx.getTimestamp())
                .build();
    }
}
