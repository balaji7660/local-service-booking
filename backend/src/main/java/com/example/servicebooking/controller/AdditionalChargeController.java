package com.example.servicebooking.controller;

import com.example.servicebooking.dto.AdditionalChargeDto;
import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.service.AdditionalChargeService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/charges")
@RequiredArgsConstructor
public class AdditionalChargeController {

    private final AdditionalChargeService additionalChargeService;

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ApiResponse<List<AdditionalChargeDto>>> getCharges(@PathVariable Long bookingId) {
        List<AdditionalChargeDto> list = additionalChargeService.getChargesForBooking(bookingId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/request")
    public ResponseEntity<ApiResponse<AdditionalChargeDto>> requestCharge(@RequestBody ChargeRequest request) {
        AdditionalChargeDto dto = additionalChargeService.requestCharge(
                request.getBookingId(),
                request.getAmount(),
                request.getDescription(),
                request.getProofImageUrl()
        );
        return ResponseEntity.ok(ApiResponse.success("Additional charge requested", dto));
    }

    @PostMapping("/{chargeId}/respond")
    public ResponseEntity<ApiResponse<AdditionalChargeDto>> respondCharge(
            @PathVariable Long chargeId,
            @RequestParam boolean approve
    ) {
        AdditionalChargeDto dto = additionalChargeService.respondToCharge(chargeId, approve);
        return ResponseEntity.ok(ApiResponse.success(approve ? "Charge approved" : "Charge declined", dto));
    }

    @Data
    public static class ChargeRequest {
        private Long bookingId;
        private BigDecimal amount;
        private String description;
        private String proofImageUrl;
    }
}
