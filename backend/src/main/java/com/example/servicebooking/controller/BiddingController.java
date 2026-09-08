package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.ProviderQuotationDto;
import com.example.servicebooking.dto.ServiceRequirementDto;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.entity.ProviderProfile;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.security.UserPrincipal;
import com.example.servicebooking.service.BiddingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bidding")
@RequiredArgsConstructor
public class BiddingController {

    private final BiddingService biddingService;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProviderProfileRepository providerProfileRepository;

    @PostMapping("/requirements")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<ServiceRequirementDto>> createRequirement(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody ServiceRequirementDto dto
    ) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        ServiceRequirementDto result = biddingService.createRequirement(customer.getId(), dto);
        return ResponseEntity.ok(ApiResponse.success("Custom requirement posted to bidding marketplace", result));
    }

    @GetMapping("/requirements/open")
    public ResponseEntity<ApiResponse<List<ServiceRequirementDto>>> getOpenRequirements(
            @RequestParam(required = false) Long categoryId
    ) {
        return ResponseEntity.ok(ApiResponse.success(biddingService.getOpenRequirements(categoryId)));
    }

    @GetMapping("/requirements/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<ServiceRequirementDto>>> getMyRequirements(
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        return ResponseEntity.ok(ApiResponse.success(biddingService.getCustomerRequirements(customer.getId())));
    }

    @PostMapping("/quotations/submit")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<ApiResponse<ProviderQuotationDto>> submitQuotation(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody ProviderQuotationDto dto
    ) {
        ProviderProfile provider = providerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Provider profile not found"));
        ProviderQuotationDto result = biddingService.submitQuotation(provider.getId(), dto);
        return ResponseEntity.ok(ApiResponse.success("Quotation submitted successfully", result));
    }

    @GetMapping("/requirements/{requirementId}/quotations")
    public ResponseEntity<ApiResponse<List<ProviderQuotationDto>>> getQuotations(
            @PathVariable Long requirementId
    ) {
        return ResponseEntity.ok(ApiResponse.success(biddingService.getQuotationsForRequirement(requirementId)));
    }

    @PostMapping("/quotations/{quotationId}/accept")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<ServiceRequirementDto>> acceptQuotation(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long quotationId
    ) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        ServiceRequirementDto result = biddingService.acceptQuotation(customer.getId(), quotationId);
        return ResponseEntity.ok(ApiResponse.success("Quotation accepted! Booking confirmed.", result));
    }
}
