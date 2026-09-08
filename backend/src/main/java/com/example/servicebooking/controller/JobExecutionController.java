package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.DigitalServiceReportDto;
import com.example.servicebooking.entity.Booking;
import com.example.servicebooking.entity.ProviderProfile;
import com.example.servicebooking.entity.ServiceChecklist;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.security.UserPrincipal;
import com.example.servicebooking.service.JobExecutionService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/execution")
@RequiredArgsConstructor
public class JobExecutionController {

    private final JobExecutionService executionService;
    private final ProviderProfileRepository providerProfileRepository;

    @PostMapping("/verify-start-otp")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    public ResponseEntity<ApiResponse<String>> verifyStartOtp(@RequestBody OtpRequest request) {
        Booking booking = executionService.verifyStartOtp(request.getBookingId(), request.getOtp());
        return ResponseEntity.ok(ApiResponse.success("Start OTP verified. Service is now IN_PROGRESS", "IN_PROGRESS"));
    }

    @GetMapping("/checklist/{categoryId}")
    public ResponseEntity<ApiResponse<List<ServiceChecklist>>> getChecklist(@PathVariable Long categoryId) {
        return ResponseEntity.ok(ApiResponse.success(executionService.getCategoryChecklist(categoryId)));
    }

    @PostMapping("/submit-report")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<ApiResponse<DigitalServiceReportDto>> submitReport(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody DigitalServiceReportDto dto
    ) {
        ProviderProfile provider = providerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Provider profile not found"));
        DigitalServiceReportDto result = executionService.submitDigitalReport(provider.getId(), dto.getBookingId(), dto);
        return ResponseEntity.ok(ApiResponse.success("Digital service report submitted", result));
    }

    @PostMapping("/verify-completion-otp")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    public ResponseEntity<ApiResponse<String>> verifyCompletionOtp(@RequestBody OtpRequest request) {
        Booking booking = executionService.verifyCompletionOtp(request.getBookingId(), request.getOtp());
        return ResponseEntity.ok(ApiResponse.success("Completion OTP verified! Service completed & warranty active.", "COMPLETED"));
    }

    @GetMapping("/report/booking/{bookingId}")
    public ResponseEntity<ApiResponse<DigitalServiceReportDto>> getReport(@PathVariable Long bookingId) {
        return ResponseEntity.ok(ApiResponse.success(executionService.getReportByBooking(bookingId)));
    }

    @Data
    public static class OtpRequest {
        private Long bookingId;
        private String otp;
    }
}
