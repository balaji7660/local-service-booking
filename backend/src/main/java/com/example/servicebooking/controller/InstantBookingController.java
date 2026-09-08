package com.example.servicebooking.controller;

import com.example.servicebooking.service.InstantBookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/instant")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class InstantBookingController {

    private final InstantBookingService instantBookingService;

    // ─── Instant Matching ETA ───────────────────────────────────────────────

    @GetMapping("/match")
    public ResponseEntity<Map<String, Object>> getInstantMatchEta(
            @RequestParam Long categoryId,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng) {
        return ResponseEntity.ok(instantBookingService.getInstantMatchEta(categoryId, lat, lng));
    }

    // ─── Create 5-Minute Price Lock ─────────────────────────────────────────

    @PostMapping("/price-lock")
    public ResponseEntity<Map<String, Object>> createPriceLock(
            @RequestParam Long serviceId,
            @RequestParam Long customerId,
            @RequestParam(required = false) String couponCode,
            @RequestParam(required = false) Boolean useCoins) {
        return ResponseEntity.ok(instantBookingService.createPriceLock(serviceId, customerId, couponCode, useCoins));
    }

    // ─── Active Flash Service Offers ────────────────────────────────────────

    @GetMapping("/flash-offers")
    public ResponseEntity<List<Map<String, Object>>> getFlashOffers() {
        return ResponseEntity.ok(instantBookingService.getActiveFlashOffers());
    }

    // ─── Claim Flash Offer ──────────────────────────────────────────────────

    @PostMapping("/flash-offers/{offerId}/claim")
    public ResponseEntity<Map<String, Object>> claimFlashOffer(
            @PathVariable Long offerId,
            @RequestParam Long customerId) {
        return ResponseEntity.ok(instantBookingService.claimFlashOffer(offerId, customerId));
    }

    // ─── One-Tap Rebook ─────────────────────────────────────────────────────

    @PostMapping("/rebook/{bookingId}")
    public ResponseEntity<Map<String, Object>> rebookService(
            @PathVariable Long bookingId,
            @RequestParam Long customerId) {
        return ResponseEntity.ok(instantBookingService.rebookService(customerId, bookingId));
    }

    // ─── Nearby Hub Capacities ──────────────────────────────────────────────

    @GetMapping("/hubs")
    public ResponseEntity<List<Map<String, Object>>> getHubCapacities() {
        return ResponseEntity.ok(instantBookingService.getHubCapacities());
    }
}
