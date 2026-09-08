package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.CustomerDashboardDto;
import com.example.servicebooking.dto.ProviderDashboardDto;
import com.example.servicebooking.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboards", description = "Role-based dynamic dashboards")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/provider/{providerId}")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    @Operation(summary = "Get provider dashboard stats, pending requests, and earnings")
    public ResponseEntity<ApiResponse<ProviderDashboardDto>> getProviderDashboard(@PathVariable Long providerId) {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getProviderDashboard(providerId)));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Get customer dashboard summary and recommended services")
    public ResponseEntity<ApiResponse<CustomerDashboardDto>> getCustomerDashboard(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getCustomerDashboard(customerId)));
    }
}
