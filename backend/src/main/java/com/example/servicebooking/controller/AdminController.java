package com.example.servicebooking.controller;

import com.example.servicebooking.dto.*;
import com.example.servicebooking.entity.Role;
import com.example.servicebooking.entity.User;
import com.example.servicebooking.entity.UserStatus;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.UserRepository;
import com.example.servicebooking.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'OPERATIONS_MANAGER', 'FINANCE_ADMIN', 'VERIFICATION_AGENT', 'MARKETING_MANAGER', 'SUPPORT_AGENT')")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Administration, metrics, provider approval, and user management")
public class AdminController {

    private final DashboardService dashboardService;
    private final ProviderService providerService;
    private final CustomerService customerService;
    private final BookingService bookingService;
    private final UserRepository userRepository;

    @GetMapping("/dashboard")
    @Operation(summary = "Get admin dashboard statistics, revenue, and charts data")
    public ResponseEntity<ApiResponse<AdminDashboardDto>> getAdminDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getAdminDashboard()));
    }

    @GetMapping("/providers")
    @Operation(summary = "Get all service providers")
    public ResponseEntity<ApiResponse<List<ProviderProfileDto>>> getAllProviders() {
        return ResponseEntity.ok(ApiResponse.ok(providerService.getAllProviders()));
    }

    @GetMapping("/customers")
    @Operation(summary = "Get all customers")
    public ResponseEntity<ApiResponse<List<CustomerProfileDto>>> getAllCustomers() {
        return ResponseEntity.ok(ApiResponse.ok(customerService.getAllCustomers()));
    }

    @GetMapping("/bookings")
    @Operation(summary = "Get all bookings across platform")
    public ResponseEntity<ApiResponse<List<BookingResponseDto>>> getAllBookings() {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.getAllBookings()));
    }

    @PatchMapping("/users/{userId}/status")
    @Operation(summary = "Toggle user status (ACTIVE, INACTIVE, SUSPENDED)")
    public ResponseEntity<ApiResponse<Void>> toggleUserStatus(
            @PathVariable Long userId,
            @RequestParam UserStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        user.setStatus(status);
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("User status updated", null));
    }
}
