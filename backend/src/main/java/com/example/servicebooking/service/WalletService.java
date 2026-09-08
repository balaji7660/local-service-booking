package com.example.servicebooking.service;

import com.example.servicebooking.dto.WalletDto;
import com.example.servicebooking.dto.WalletTransactionDto;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.entity.Wallet;
import com.example.servicebooking.entity.WalletTransaction;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.repository.WalletRepository;
import com.example.servicebooking.repository.WalletTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final WalletRepository walletRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final CustomerProfileRepository customerProfileRepository;

    @Transactional
    public Wallet getOrCreateWallet(Long customerId) {
        return walletRepository.findByCustomerId(customerId)
                .orElseGet(() -> {
                    CustomerProfile customer = customerProfileRepository.findById(customerId)
                            .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));
                    Wallet newWallet = Wallet.builder()
                            .customer(customer)
                            .cashBalance(BigDecimal.valueOf(1000.00)) // initial seed bonus for demonstration
                            .refundBalance(BigDecimal.ZERO)
                            .promotionalBalance(BigDecimal.valueOf(250.00))
                            .build();
                    Wallet saved = walletRepository.save(newWallet);
                    // Add initial seed transactions
                    recordTransaction(saved, "CREDIT", BigDecimal.valueOf(1000.00), "Initial Welcome Deposit", "SEED-01");
                    recordTransaction(saved, "PROMO", BigDecimal.valueOf(250.00), "App Launch Welcome Bonus", "PROMO-01");
                    return saved;
                });
    }

    public WalletDto getWalletDetails(Long customerId) {
        Wallet wallet = getOrCreateWallet(customerId);
        List<WalletTransactionDto> transactions = walletTransactionRepository.findByWalletIdOrderByTimestampDesc(wallet.getId())
                .stream()
                .map(this::mapTransactionToDto)
                .collect(Collectors.toList());

        return WalletDto.builder()
                .id(wallet.getId())
                .customerId(customerId)
                .cashBalance(wallet.getCashBalance())
                .refundBalance(wallet.getRefundBalance())
                .promotionalBalance(wallet.getPromotionalBalance())
                .totalBalance(wallet.getTotalBalance())
                .currency(wallet.getCurrency())
                .recentTransactions(transactions)
                .build();
    }

    @Transactional
    public WalletDto addMoney(Long customerId, BigDecimal amount, String paymentMethod) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount to add must be positive");
        }
        Wallet wallet = getOrCreateWallet(customerId);
        wallet.setCashBalance(wallet.getCashBalance().add(amount));
        walletRepository.save(wallet);

        recordTransaction(wallet, "CREDIT", amount, "Top-up via " + (paymentMethod != null ? paymentMethod : "UPI"), "TOPUP-" + System.currentTimeMillis());
        return getWalletDetails(customerId);
    }

    @Transactional
    public void deductBalance(Long customerId, BigDecimal amount, String description, String referenceId) {
        Wallet wallet = getOrCreateWallet(customerId);
        if (wallet.getTotalBalance().compareTo(amount) < 0) {
            throw new IllegalStateException("Insufficient wallet balance. Total: " + wallet.getTotalBalance() + ", Required: " + amount);
        }

        // Deduct first from promo, then refund, then cash
        BigDecimal remaining = amount;

        if (wallet.getPromotionalBalance().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal promoDeduct = wallet.getPromotionalBalance().min(remaining);
            wallet.setPromotionalBalance(wallet.getPromotionalBalance().subtract(promoDeduct));
            remaining = remaining.subtract(promoDeduct);
        }

        if (remaining.compareTo(BigDecimal.ZERO) > 0 && wallet.getRefundBalance().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal refundDeduct = wallet.getRefundBalance().min(remaining);
            wallet.setRefundBalance(wallet.getRefundBalance().subtract(refundDeduct));
            remaining = remaining.subtract(refundDeduct);
        }

        if (remaining.compareTo(BigDecimal.ZERO) > 0) {
            wallet.setCashBalance(wallet.getCashBalance().subtract(remaining));
        }

        walletRepository.save(wallet);
        recordTransaction(wallet, "DEBIT", amount, description, referenceId);
    }

    @Transactional
    public void creditRefund(Long customerId, BigDecimal amount, String reason, String referenceId) {
        Wallet wallet = getOrCreateWallet(customerId);
        wallet.setRefundBalance(wallet.getRefundBalance().add(amount));
        walletRepository.save(wallet);
        recordTransaction(wallet, "REFUND", amount, "Refund for: " + reason, referenceId);
    }

    private void recordTransaction(Wallet wallet, String type, BigDecimal amount, String description, String refId) {
        WalletTransaction tx = WalletTransaction.builder()
                .wallet(wallet)
                .type(type)
                .amount(amount)
                .description(description)
                .referenceId(refId)
                .build();
        walletTransactionRepository.save(tx);
    }

    private WalletTransactionDto mapTransactionToDto(WalletTransaction tx) {
        return WalletTransactionDto.builder()
                .id(tx.getId())
                .type(tx.getType())
                .amount(tx.getAmount())
                .description(tx.getDescription())
                .referenceId(tx.getReferenceId())
                .timestamp(tx.getTimestamp())
                .build();
    }
}
