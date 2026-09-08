package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.entity.RecurringFrequency;
import com.example.servicebooking.entity.RecurringSchedule;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.security.UserPrincipal;
import com.example.servicebooking.service.RecurringService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/recurring")
@RequiredArgsConstructor
public class RecurringController {

    private final RecurringService recurringService;
    private final CustomerProfileRepository customerProfileRepository;

    @PostMapping("/subscribe")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<RecurringSchedule>> subscribe(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody SubscribeRequest request
    ) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));

        RecurringSchedule schedule = recurringService.createSchedule(
                customer.getId(),
                request.getServiceId(),
                request.getProviderId(),
                request.getFrequency(),
                request.getTimeSlot(),
                request.getStartDate(),
                request.getAddress()
        );
        return ResponseEntity.ok(ApiResponse.success("Recurring service schedule created", schedule));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<RecurringSchedule>>> getMySchedules(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userPrincipal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Customer profile not found"));
        return ResponseEntity.ok(ApiResponse.success(recurringService.getCustomerSchedules(customer.getId())));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<RecurringSchedule>> toggle(
            @PathVariable Long id,
            @RequestParam boolean active
    ) {
        return ResponseEntity.ok(ApiResponse.success("Schedule status updated", recurringService.toggleSchedule(id, active)));
    }

    @Data
    public static class SubscribeRequest {
        private Long serviceId;
        private Long providerId;
        private RecurringFrequency frequency;
        private String timeSlot;
        private LocalDate startDate;
        private String address;
    }
}
