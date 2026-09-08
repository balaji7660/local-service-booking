package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.BookingRequestDto;
import com.example.servicebooking.dto.BookingResponseDto;
import com.example.servicebooking.entity.BookingStatus;
import com.example.servicebooking.security.UserPrincipal;
import com.example.servicebooking.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@Tag(name = "Bookings", description = "Endpoints for creating and managing service bookings")
public class BookingController {

    private final BookingService bookingService;

    @PostMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Create a new booking with slot verification & auto confirmation")
    public ResponseEntity<ApiResponse<BookingResponseDto>> createBooking(
            @PathVariable Long customerId,
            @Valid @RequestBody BookingRequestDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Booking created successfully", bookingService.createBooking(customerId, dto)));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Get bookings for a specific customer")
    public ResponseEntity<ApiResponse<List<BookingResponseDto>>> getCustomerBookings(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.getCustomerBookings(customerId)));
    }

    @GetMapping("/provider/{providerId}")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    @Operation(summary = "Get bookings for a specific provider")
    public ResponseEntity<ApiResponse<List<BookingResponseDto>>> getProviderBookings(@PathVariable Long providerId) {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.getProviderBookings(providerId)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get booking details by ID")
    public ResponseEntity<ApiResponse<BookingResponseDto>> getBookingById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.getBookingById(id)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    @Operation(summary = "Update booking status (ACCEPTED, IN_PROGRESS, COMPLETED, REJECTED)")
    public ResponseEntity<ApiResponse<BookingResponseDto>> updateBookingStatus(
            @PathVariable Long id,
            @RequestParam BookingStatus status,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(ApiResponse.ok("Booking status updated", bookingService.updateBookingStatus(id, status, reason)));
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Cancel a booking")
    public ResponseEntity<ApiResponse<BookingResponseDto>> cancelBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(ApiResponse.ok("Booking cancelled", bookingService.cancelBooking(id, userPrincipal.getId(), reason)));
    }
}
