package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.ProviderAvailabilityDto;
import com.example.servicebooking.dto.ProviderProfileDto;
import com.example.servicebooking.dto.ProviderSearchFilterDto;
import com.example.servicebooking.dto.ReviewResponseDto;
import com.example.servicebooking.entity.VerificationStatus;
import com.example.servicebooking.service.BookingService;
import com.example.servicebooking.service.ProviderService;
import com.example.servicebooking.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/providers")
@RequiredArgsConstructor
@Tag(name = "Providers", description = "Endpoints for provider discovery, profile, and availability")
public class ProviderController {

    private final ProviderService providerService;
    private final BookingService bookingService;
    private final ReviewService reviewService;

    @PostMapping("/search")
    @Operation(summary = "Search nearby providers by location, category, rating, price, and distance")
    public ResponseEntity<ApiResponse<List<ProviderProfileDto>>> searchProviders(@RequestBody(required = false) ProviderSearchFilterDto filter) {
        if (filter == null) filter = new ProviderSearchFilterDto();
        return ResponseEntity.ok(ApiResponse.ok(providerService.searchNearbyProviders(filter)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get provider profile by ID with distance relative to coordinates")
    public ResponseEntity<ApiResponse<ProviderProfileDto>> getProviderById(
            @PathVariable Long id,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lon) {
        return ResponseEntity.ok(ApiResponse.ok(providerService.getProviderById(id, lat, lon)));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get provider profile by User ID")
    public ResponseEntity<ApiResponse<ProviderProfileDto>> getProviderByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(providerService.getProviderByUserId(userId)));
    }

    @GetMapping("/{id}/slots")
    @Operation(summary = "Get available time slots for a provider on a specific date")
    public ResponseEntity<ApiResponse<List<String>>> getAvailableSlots(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam Long serviceId) {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.getAvailableSlots(id, date, serviceId)));
    }

    @GetMapping("/{id}/reviews")
    @Operation(summary = "Get customer reviews for a provider")
    public ResponseEntity<ApiResponse<List<ReviewResponseDto>>> getProviderReviews(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getReviewsForProvider(id)));
    }

    @PutMapping("/{id}/profile")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    @Operation(summary = "Update provider profile")
    public ResponseEntity<ApiResponse<ProviderProfileDto>> updateProfile(
            @PathVariable Long id,
            @RequestBody ProviderProfileDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully", providerService.updateProfile(id, dto)));
    }

    @PutMapping("/{id}/availabilities")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    @Operation(summary = "Update provider weekly working schedule & availabilities")
    public ResponseEntity<ApiResponse<ProviderProfileDto>> updateAvailabilities(
            @PathVariable Long id,
            @RequestBody List<ProviderAvailabilityDto> availabilities) {
        return ResponseEntity.ok(ApiResponse.ok("Schedule updated successfully", providerService.updateAvailabilities(id, availabilities)));
    }

    @PatchMapping("/{id}/verification")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update provider verification status (Admin only)")
    public ResponseEntity<ApiResponse<Void>> setVerificationStatus(
            @PathVariable Long id,
            @RequestParam VerificationStatus status) {
        providerService.setVerificationStatus(id, status);
        return ResponseEntity.ok(ApiResponse.ok("Verification status updated", null));
    }
}
