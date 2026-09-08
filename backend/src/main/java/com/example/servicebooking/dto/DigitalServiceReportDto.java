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
public class DigitalServiceReportDto {
    private Long id;
    private Long bookingId;
    private String serviceName;
    private String customerName;
    private String providerBusinessName;
    private String workPerformed;
    private String partsUsed;
    private Integer timeSpentMinutes;
    private String beforeImageUrl;
    private String duringImageUrl;
    private String afterImageUrl;
    private String checklistCompletedJson;
    private String providerSignature;
    private String customerSignature;
    private Integer warrantyDays;
    private LocalDateTime createdAt;
}
