package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.DisputeDto;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.entity.ProviderProfile;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.security.UserPrincipal;
import com.example.servicebooking.service.DisputeService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/disputes")
@RequiredArgsConstructor
public class DisputeController {

    private final DisputeService disputeService;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProviderProfileRepository providerProfileRepository;

    @PostMapping("/open")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<DisputeDto>> openDispute(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody OpenDisputeRequest request
    ) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        DisputeDto dto = disputeService.openDispute(
                customer.getId(),
                request.getBookingId(),
                request.getSubject(),
                request.getDescription()
        );
        return ResponseEntity.ok(ApiResponse.success("Dispute opened", dto));
    }

    @PostMapping("/{disputeId}/respond")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<ApiResponse<DisputeDto>> providerRespond(
            @PathVariable Long disputeId,
            @RequestBody ProviderRespondRequest request
    ) {
        DisputeDto dto = disputeService.providerRespond(disputeId, request.getResponse());
        return ResponseEntity.ok(ApiResponse.success("Provider response recorded", dto));
    }

    @PostMapping("/{disputeId}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DisputeDto>> resolveDispute(
            @PathVariable Long disputeId,
            @RequestBody ResolveDisputeRequest request
    ) {
        DisputeDto dto = disputeService.resolveDispute(
                disputeId,
                request.getDecision(),
                request.getCompensationAmount(),
                request.getAwardedCoins()
        );
        return ResponseEntity.ok(ApiResponse.success("Dispute resolved by Admin", dto));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<DisputeDto>>> getMyDisputes(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if ("PROVIDER".equals(userPrincipal.getRole().name())) {
            ProviderProfile provider = providerProfileRepository.findByUserId(userPrincipal.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Provider profile not found"));
            return ResponseEntity.ok(ApiResponse.success(disputeService.getProviderDisputes(provider.getId())));
        } else {
            CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
            return ResponseEntity.ok(ApiResponse.success(disputeService.getCustomerDisputes(customer.getId())));
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<DisputeDto>>> getAllDisputes() {
        return ResponseEntity.ok(ApiResponse.success(disputeService.getAllDisputes()));
    }

    @Data
    public static class OpenDisputeRequest {
        private Long bookingId;
        private String subject;
        private String description;
    }

    @Data
    public static class ProviderRespondRequest {
        private String response;
    }

    @Data
    public static class ResolveDisputeRequest {
        private String decision;
        private BigDecimal compensationAmount;
        private Integer awardedCoins;
    }
}
