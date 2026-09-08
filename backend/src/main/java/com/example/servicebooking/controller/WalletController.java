package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.WalletDto;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.security.UserPrincipal;
import com.example.servicebooking.service.WalletService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;
    private final CustomerProfileRepository customerProfileRepository;

    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<WalletDto>> getMyWallet(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        WalletDto wallet = walletService.getWalletDetails(customer.getId());
        return ResponseEntity.ok(ApiResponse.success(wallet));
    }

    @PostMapping("/top-up")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<WalletDto>> addMoney(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody TopUpRequest request
    ) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        WalletDto wallet = walletService.addMoney(customer.getId(), request.getAmount(), request.getPaymentMethod());
        return ResponseEntity.ok(ApiResponse.success("Wallet top-up successful", wallet));
    }

    @Data
    public static class TopUpRequest {
        private BigDecimal amount;
        private String paymentMethod;
    }
}
