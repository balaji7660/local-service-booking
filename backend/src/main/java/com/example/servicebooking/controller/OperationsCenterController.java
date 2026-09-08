package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.OperationsMetricsDto;
import com.example.servicebooking.dto.ProviderLeaderboardDto;
import com.example.servicebooking.entity.CityArea;
import com.example.servicebooking.service.OperationsCenterService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/operations")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'OPERATIONS_MANAGER')")
public class OperationsCenterController {

    private final OperationsCenterService operationsCenterService;

    @GetMapping("/live-metrics")
    public ResponseEntity<ApiResponse<OperationsMetricsDto>> getLiveMetrics() {
        return ResponseEntity.ok(ApiResponse.success(operationsCenterService.getLiveOperationsMetrics()));
    }

    @GetMapping("/provider-leaderboard")
    public ResponseEntity<ApiResponse<List<ProviderLeaderboardDto>>> getLeaderboard() {
        return ResponseEntity.ok(ApiResponse.success(operationsCenterService.getProviderLeaderboard()));
    }

    @GetMapping("/city-areas")
    public ResponseEntity<ApiResponse<List<CityArea>>> getCityAreas() {
        return ResponseEntity.ok(ApiResponse.success(operationsCenterService.getCityAreas()));
    }

    @PatchMapping("/city-areas/{id}/surge")
    public ResponseEntity<ApiResponse<CityArea>> updateSurge(
            @PathVariable Long id,
            @RequestParam BigDecimal surgeMultiplier
    ) {
        return ResponseEntity.ok(ApiResponse.success("Area surge pricing updated", operationsCenterService.updateSurgeMultiplier(id, surgeMultiplier)));
    }

    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<java.util.List<java.util.Map<String, Object>>>> getBookings() {
        return ResponseEntity.ok(ApiResponse.success(operationsCenterService.getOperationsBookings()));
    }

    @GetMapping("/available-providers")
    public ResponseEntity<ApiResponse<java.util.List<java.util.Map<String, Object>>>> getAvailableProviders() {
        return ResponseEntity.ok(ApiResponse.success(operationsCenterService.getAvailableProviders()));
    }

    @PostMapping("/dispatch")
    public ResponseEntity<ApiResponse<Void>> dispatchProvider(
            @RequestParam Long bookingId,
            @RequestParam Long providerId
    ) {
        operationsCenterService.dispatchProvider(bookingId, providerId);
        return ResponseEntity.ok(ApiResponse.success("Provider dispatched successfully", null));
    }
}
