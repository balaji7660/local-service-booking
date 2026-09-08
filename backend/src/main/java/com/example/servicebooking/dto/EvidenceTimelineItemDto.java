package com.example.servicebooking.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EvidenceTimelineItemDto {
    private String timestamp;
    private String event;
    private String evidenceType;
    private String fileUrl;
    private String actor; // PROVIDER, CUSTOMER, SYSTEM
    private String description;
}
