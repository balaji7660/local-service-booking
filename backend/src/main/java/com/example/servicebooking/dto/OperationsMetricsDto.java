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
public class OperationsMetricsDto {
    private Long activeJobsCount;
    private Long unassignedBookingsCount;
    private Long providersOnlineCount;
    private Long emergencyRequestsCount;
    private Long openDisputesCount;
    private BigDecimal todayRevenue;
    private Double platformAverageRating;
    private List<LiveBookingMarkerDto> liveBookings;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LiveBookingMarkerDto {
        private Long bookingId;
        private String serviceName;
        private String customerName;
        private String providerBusinessName;
        private String status;
        private Boolean isEmergency;
        private Double latitude;
        private Double longitude;
        private String address;
    }
}
