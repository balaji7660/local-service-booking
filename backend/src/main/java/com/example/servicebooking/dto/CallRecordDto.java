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
public class CallRecordDto {
    private Long id;
    private Long bookingId;
    private String callerRole;
    private String receiverRole;
    private String maskedCallerNumber;
    private String maskedReceiverNumber;
    private Integer durationSeconds;
    private String callStatus;
    private Boolean recordingConsentNotified;
    private LocalDateTime initiatedAt;
    private LocalDateTime endedAt;
}
