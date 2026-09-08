package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.AppCoinWalletDto;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.security.UserPrincipal;
import com.example.servicebooking.service.CoinService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/coins")
@RequiredArgsConstructor
public class CoinController {

    private final CoinService coinService;
    private final CustomerProfileRepository customerProfileRepository;

    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<AppCoinWalletDto>> getMyCoins(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        AppCoinWalletDto wallet = coinService.getCoinWalletDetails(customer.getId());
        return ResponseEntity.ok(ApiResponse.success(wallet));
    }
}
