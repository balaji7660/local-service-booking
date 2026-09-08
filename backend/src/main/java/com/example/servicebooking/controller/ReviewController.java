package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.ReviewRequestDto;
import com.example.servicebooking.dto.ReviewResponseDto;
import com.example.servicebooking.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Customer reviews and provider replies")
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Submit a rating & review for a completed booking")
    public ResponseEntity<ApiResponse<ReviewResponseDto>> submitReview(
            @PathVariable Long customerId,
            @Valid @RequestBody ReviewRequestDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Review submitted successfully", reviewService.createReview(customerId, dto)));
    }

    @GetMapping("/provider/{providerId}")
    @Operation(summary = "Get reviews for a provider")
    public ResponseEntity<ApiResponse<List<ReviewResponseDto>>> getProviderReviews(@PathVariable Long providerId) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getReviewsForProvider(providerId)));
    }

    @PostMapping("/{reviewId}/reply/provider/{providerId}")
    @PreAuthorize("hasAnyRole('PROVIDER', 'ADMIN')")
    @Operation(summary = "Provider reply to a customer review")
    public ResponseEntity<ApiResponse<ReviewResponseDto>> replyToReview(
            @PathVariable Long reviewId,
            @PathVariable Long providerId,
            @RequestBody String reply) {
        return ResponseEntity.ok(ApiResponse.ok("Reply posted successfully", reviewService.replyToReview(reviewId, providerId, reply)));
    }
}
