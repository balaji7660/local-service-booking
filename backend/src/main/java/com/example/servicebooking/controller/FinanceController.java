package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.RefundResponseDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.repository.*;
import com.example.servicebooking.service.RefundService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/finance")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'FINANCE_ADMIN')")
public class FinanceController {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final ProviderPayoutRepository payoutRepository;
    private final RefundRepository refundRepository;
    private final RefundService refundService;
    private final DisputeRepository disputeRepository;

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getFinancialOverview() {
        BigDecimal totalGross = paymentRepository.getTotalRevenue();
        if (totalGross == null) totalGross = BigDecimal.ZERO;

        BigDecimal platformFee = totalGross.multiply(BigDecimal.valueOf(0.15)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal providerShare = totalGross.subtract(platformFee);

        long pendingRefunds = refundRepository.findByStatus(RefundStatus.REQUESTED).size();
        long disputedCount = disputeRepository.findByStatus(DisputeStatus.OPEN).size();
        long totalTxns = paymentRepository.count();

        Map<String, Object> overview = new HashMap<>();
        overview.put("totalGrossRevenue", totalGross);
        overview.put("platformFeeEarned", platformFee);
        overview.put("providerPayoutsTotal", providerShare);
        overview.put("pendingRefundsCount", pendingRefunds);
        overview.put("openDisputesCount", disputedCount);
        overview.put("totalTransactionsCount", totalTxns);

        return ResponseEntity.ok(ApiResponse.success(overview));
    }

    @GetMapping("/transactions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTransactions() {
        List<Payment> payments = paymentRepository.findAll();
        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd MMM, hh:mm a");

        List<Map<String, Object>> txns = payments.stream().map(p -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", p.getTransactionId() != null ? p.getTransactionId() : ("TXN-" + p.getId()));
            map.put("bookingId", p.getBooking() != null ? ("BK-" + p.getBooking().getId()) : "N/A");
            map.put("customer", (p.getBooking() != null && p.getBooking().getCustomer() != null)
                    ? p.getBooking().getCustomer().getUser().getName() : "Customer");
            map.put("provider", (p.getBooking() != null && p.getBooking().getProvider() != null)
                    ? p.getBooking().getProvider().getBusinessName() : "LocalPro Partner");
            map.put("gross", p.getAmount());

            BigDecimal fee = p.getAmount().multiply(BigDecimal.valueOf(0.15)).setScale(2, RoundingMode.HALF_UP);
            map.put("platformFee", fee);
            map.put("providerEarnings", p.getAmount().subtract(fee));
            map.put("paymentMethod", p.getPaymentMethod() != null ? p.getPaymentMethod().name() : "UPI");
            map.put("status", p.getPaymentStatus() != null ? p.getPaymentStatus().name() : "SUCCESS");
            map.put("date", p.getPaidAt() != null ? p.getPaidAt().format(dtf) : "Today");
            map.put("gatewayRef", p.getTransactionId());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(txns));
    }

    @GetMapping("/refunds")
    public ResponseEntity<ApiResponse<List<RefundResponseDto>>> getRefunds() {
        return ResponseEntity.ok(ApiResponse.success(refundService.getAllRefunds()));
    }

    @GetMapping("/payouts")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getPayouts() {
        List<ProviderPayout> payouts = payoutRepository.findAll();
        List<Map<String, Object>> result = payouts.stream().map(p -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", "PAY-" + p.getId());
            map.put("provider", p.getProvider() != null ? p.getProvider().getBusinessName() : "Partner");
            map.put("bankAccount", p.getBankAccount());
            map.put("amount", "₹" + p.getAmount());
            map.put("cycle", p.getCycle() != null ? p.getCycle() : "Weekly Payout Cycle");
            map.put("status", p.getStatus());
            map.put("completedJobs", p.getCompletedJobs());
            map.put("holdReason", p.getHoldReason());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping("/payouts/{id}/process")
    public ResponseEntity<ApiResponse<Void>> processPayout(@PathVariable Long id) {
        ProviderPayout p = payoutRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payout not found: " + id));
        p.setStatus("COMPLETED");
        payoutRepository.save(p);
        return ResponseEntity.ok(ApiResponse.success("Payout processed via automated settlement batch", null));
    }

    @PostMapping("/payouts/{id}/hold")
    public ResponseEntity<ApiResponse<Void>> togglePayoutHold(@PathVariable Long id) {
        ProviderPayout p = payoutRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payout not found: " + id));
        boolean isHold = "ON_HOLD".equalsIgnoreCase(p.getStatus());
        p.setStatus(isHold ? "READY_TO_PROCESS" : "ON_HOLD");
        if (isHold) {
            p.setHoldReason(null);
        } else {
            p.setHoldReason("Compliance & Tax Review Audit");
        }
        payoutRepository.save(p);
        return ResponseEntity.ok(ApiResponse.success("Payout status updated", null));
    }
}
