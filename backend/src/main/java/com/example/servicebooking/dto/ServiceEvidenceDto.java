package com.example.servicebooking.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceEvidenceDto {
    private Long id;
    private Long bookingId;
    private Long providerId;
    private String providerBusinessName;
    private String evidenceType;
    private String fileUrl;
    private String title;
    private String description;
    private String locationMetadata;
    private Long fileSizeBytes;
    private Integer durationSeconds;
    private String mimeType;
    private String reviewStatus;
    private Boolean isMandatory;
    private String partName;
    private String partNumber;
    private String partType;
    private BigDecimal partPrice;
    private String adminNotes;
    private String uploadedAt;
}
