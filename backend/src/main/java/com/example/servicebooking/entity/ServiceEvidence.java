package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "service_evidence", indexes = {
    @Index(name = "idx_evidence_booking", columnList = "booking_id"),
    @Index(name = "idx_evidence_provider", columnList = "provider_id"),
    @Index(name = "idx_evidence_type", columnList = "evidenceType")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceEvidence {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "provider_id", nullable = false)
    private ProviderProfile provider;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private CustomerProfile customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id")
    private ServiceOffering service;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private EvidenceType evidenceType;

    @Column(nullable = false, length = 1000)
    private String fileUrl;

    @Column(length = 200)
    private String title;

    @Column(length = 500)
    private String description;

    @Column(length = 300)
    private String locationMetadata;

    private Long fileSizeBytes;

    private Integer durationSeconds;

    @Column(length = 100)
    private String mimeType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private EvidenceReviewStatus reviewStatus = EvidenceReviewStatus.SUBMITTED;

    @Builder.Default
    private Boolean isMandatory = true;

    // Part replacement fields
    @Column(length = 200)
    private String partName;

    @Column(length = 100)
    private String partNumber;

    @Column(length = 30)
    private String partType; // REMOVED_OLD_PART or INSTALLED_NEW_PART

    @Column(precision = 10, scale = 2)
    private BigDecimal partPrice;

    @Column(length = 500)
    private String adminNotes;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime uploadedAt;
}
