package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "evidence_requirement_config")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EvidenceRequirementConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private ServiceCategory category;

    @Builder.Default
    private Integer minBeforePhotos = 1;

    @Builder.Default
    private Integer minDuringPhotos = 0;

    @Builder.Default
    private Integer minAfterPhotos = 1;

    @Builder.Default
    private Boolean videoRequired = false;

    @Builder.Default
    private Integer maxVideoSeconds = 60;

    @Builder.Default
    private Long maxFileSizeBytes = 10485760L; // 10MB

    @Builder.Default
    private Boolean customerApprovalRequired = true;

    @Builder.Default
    private Boolean otpCompletionRequired = true;
}
