package com.example.servicebooking.dto;

import com.example.servicebooking.entity.AssignmentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingAssignmentDto {
    private Long id;
    private Long bookingId;
    private Long providerId;
    private String providerBusinessName;
    private AssignmentStatus status;
    private Double rankingScore;
    private String rejectionReason;
    private LocalDateTime offeredAt;
    private LocalDateTime respondedAt;
}
