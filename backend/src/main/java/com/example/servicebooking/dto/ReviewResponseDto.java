package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewResponseDto {
    private Long id;
    private Long bookingId;
    private Long customerId;
    private String customerName;
    private String customerAvatarUrl;
    private Long providerId;
    private String providerBusinessName;
    private Integer rating;
    private String comment;
    private String providerReply;
    private LocalDateTime createdAt;
}
