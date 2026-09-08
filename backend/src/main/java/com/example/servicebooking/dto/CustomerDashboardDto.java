package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerDashboardDto {
    private long totalBookings;
    private long upcomingBookings;
    private long completedBookings;
    private long pendingBookings;
    private List<BookingResponseDto> recentBookings;
    private List<ProviderProfileDto> recommendedProviders;
}
