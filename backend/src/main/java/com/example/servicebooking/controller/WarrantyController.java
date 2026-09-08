package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.WarrantyClaimDto;
import com.example.servicebooking.dto.WarrantyDto;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.entity.WarrantyClaimStatus;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.security.UserPrincipal;
import com.example.servicebooking.service.WarrantyService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/warranties")
@RequiredArgsConstructor
public class WarrantyController {

    private final WarrantyService warrantyService;
    private final CustomerProfileRepository customerProfileRepository;

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<WarrantyDto>>> getMyWarranties(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        return ResponseEntity.ok(ApiResponse.success(warrantyService.getCustomerWarranties(customer.getId())));
    }

    @PostMapping("/{warrantyId}/claim")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<WarrantyClaimDto>> claimWarranty(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long warrantyId,
            @RequestBody ClaimRequest request
    ) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        WarrantyClaimDto claim = warrantyService.claimWarranty(
                customer.getId(),
                warrantyId,
                request.getIssueDescription(),
                request.getPhotoProofUrl()
        );
        return ResponseEntity.ok(ApiResponse.success("Warranty claim submitted successfully", claim));
    }

    @PatchMapping("/claims/{claimId}/status")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    public ResponseEntity<ApiResponse<WarrantyClaimDto>> updateClaimStatus(
            @PathVariable Long claimId,
            @RequestParam WarrantyClaimStatus status,
            @RequestParam(required = false) String resolutionNotes
    ) {
        WarrantyClaimDto claim = warrantyService.updateClaimStatus(claimId, status, resolutionNotes);
        return ResponseEntity.ok(ApiResponse.success("Warranty claim status updated", claim));
    }

    @Data
    public static class ClaimRequest {
        private String issueDescription;
        private String photoProofUrl;
    }
}
