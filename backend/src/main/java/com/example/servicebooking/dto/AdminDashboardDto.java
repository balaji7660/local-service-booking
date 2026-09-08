package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardDto {
    private long totalCustomers;
    private long totalProviders;
    private long totalServices;
    private long totalBookings;
    private long pendingBookings;
    private long completedBookings;
    private long cancelledBookings;
    private BigDecimal totalRevenue;
    private long openComplaints;
    private List<BookingResponseDto> recentBookings;
    private List<ProviderProfileDto> recentProviders;
    private Map<String, Long> bookingsByCategory;
}
