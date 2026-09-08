package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.ServiceOfferingDto;
import com.example.servicebooking.service.ServiceOfferingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
@Tag(name = "Service Offerings", description = "Endpoints for provider services and catalog")
public class ServiceOfferingController {

    private final ServiceOfferingService serviceOfferingService;

    @GetMapping("/provider/{providerId}")
    @Operation(summary = "Get active services offered by a provider")
    public ResponseEntity<ApiResponse<List<ServiceOfferingDto>>> getServicesByProvider(@PathVariable Long providerId) {
        return ResponseEntity.ok(ApiResponse.ok(serviceOfferingService.getServicesByProvider(providerId)));
    }

    @GetMapping("/category/{categoryId}")
    @Operation(summary = "Get active services under a specific category")
    public ResponseEntity<ApiResponse<List<ServiceOfferingDto>>> getServicesByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(ApiResponse.ok(serviceOfferingService.getServicesByCategory(categoryId)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get service details by ID")
    public ResponseEntity<ApiResponse<ServiceOfferingDto>> getServiceById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(serviceOfferingService.getServiceById(id)));
    }

    @PostMapping("/provider/{providerId}")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    @Operation(summary = "Create a new service for a provider")
    public ResponseEntity<ApiResponse<ServiceOfferingDto>> createService(
            @PathVariable Long providerId,
            @Valid @RequestBody ServiceOfferingDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Service created successfully", serviceOfferingService.createService(providerId, dto)));
    }

    @PutMapping("/{id}/provider/{providerId}")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    @Operation(summary = "Update an existing service")
    public ResponseEntity<ApiResponse<ServiceOfferingDto>> updateService(
            @PathVariable Long id,
            @PathVariable Long providerId,
            @Valid @RequestBody ServiceOfferingDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Service updated successfully", serviceOfferingService.updateService(id, providerId, dto)));
    }

    @DeleteMapping("/{id}/provider/{providerId}")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    @Operation(summary = "Delete/deactivate a service")
    public ResponseEntity<ApiResponse<Void>> deleteService(
            @PathVariable Long id,
            @PathVariable Long providerId) {
        serviceOfferingService.deleteService(id, providerId);
        return ResponseEntity.ok(ApiResponse.ok("Service deactivated successfully", null));
    }
}
