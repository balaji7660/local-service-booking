package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.CustomerProfileDto;
import com.example.servicebooking.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customer")
@RequiredArgsConstructor
@Tag(name = "Customer", description = "Customer profile management")
public class CustomerController {

    private final CustomerService customerService;

    @GetMapping("/{id}/profile")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Get customer profile by ID")
    public ResponseEntity<ApiResponse<CustomerProfileDto>> getProfile(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(customerService.getCustomerProfile(id)));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Get customer profile by User ID")
    public ResponseEntity<ApiResponse<CustomerProfileDto>> getProfileByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(customerService.getCustomerByUserId(userId)));
    }

    @PutMapping("/{id}/profile")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Update customer profile and default address")
    public ResponseEntity<ApiResponse<CustomerProfileDto>> updateProfile(
            @PathVariable Long id,
            @RequestBody CustomerProfileDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully", customerService.updateProfile(id, dto)));
    }
}
