package com.example.servicebooking.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EvidenceRequirementsDto {
    private Long categoryId;
    private String categoryName;
    private Integer minBeforePhotos;
    private Integer minDuringPhotos;
    private Integer minAfterPhotos;
    private Boolean videoRequired;
    private Integer maxVideoSeconds;
    private Long maxFileSizeBytes;
    private Boolean customerApprovalRequired;
    private Boolean otpCompletionRequired;
}
