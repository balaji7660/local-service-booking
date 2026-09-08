package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.RefundRequestDto;
import com.example.servicebooking.dto.RefundResponseDto;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.security.UserPrincipal;
import com.example.servicebooking.service.RefundService;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/refunds")
@RequiredArgsConstructor
public class RefundController {

    private final RefundService refundService;
    private final CustomerProfileRepository customerProfileRepository;

    @PostMapping("/request")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<RefundResponseDto>> requestRefund(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody RefundRequestDto dto
    ) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        RefundResponseDto response = refundService.requestRefund(customer.getId(), dto);
        return ResponseEntity.ok(ApiResponse.success("Refund requested successfully", response));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<RefundResponseDto>>> getMyRefunds(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        List<RefundResponseDto> list = refundService.getCustomerRefunds(customer.getId());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'FINANCE_ADMIN')")
    public ResponseEntity<ApiResponse<List<RefundResponseDto>>> getAllRefunds() {
        List<RefundResponseDto> list = refundService.getAllRefunds();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/{refundId}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'FINANCE_ADMIN')")
    public ResponseEntity<ApiResponse<RefundResponseDto>> approveRefund(
            @PathVariable Long refundId,
            @RequestBody(required = false) ApproveRefundRequest request
    ) {
        BigDecimal amount = request != null ? request.getAmount() : null;
        String notes = request != null ? request.getAdminNotes() : "Approved by administrator";
        RefundResponseDto response = refundService.approveRefund(refundId, amount, notes);
        return ResponseEntity.ok(ApiResponse.success("Refund approved and credited to wallet", response));
    }

    @PostMapping("/{refundId}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'FINANCE_ADMIN')")
    public ResponseEntity<ApiResponse<RefundResponseDto>> rejectRefund(
            @PathVariable Long refundId,
            @RequestBody(required = false) RejectRefundRequest request
    ) {
        String reason = request != null ? request.getAdminReason() : "Declined per policy";
        RefundResponseDto response = refundService.rejectRefund(refundId, reason);
        return ResponseEntity.ok(ApiResponse.success("Refund rejected", response));
    }

    @Data
    public static class ApproveRefundRequest {
        private BigDecimal amount;
        private String adminNotes;
    }

    @Data
    public static class RejectRefundRequest {
        private String adminReason;
    }
}
