package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProviderDashboardDto {
    private long todayBookingsCount;
    private long pendingRequestsCount;
    private long completedBookingsCount;
    private BigDecimal totalEarnings;
    private Double averageRating;
    private Integer reviewCount;
    private List<BookingResponseDto> todayBookings;
    private List<BookingResponseDto> pendingRequests;
    private List<ReviewResponseDto> recentReviews;
}
