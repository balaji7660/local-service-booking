package com.example.servicebooking.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "provider_verification_documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProviderVerificationDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "provider_id", nullable = false)
    @JsonIgnore
    private ProviderProfile provider;

    @Column(nullable = false, length = 100)
    private String documentType; // Aadhaar ID, PAN Card, Trade Certificate, Police Clearance

    @Column(length = 100)
    private String documentNumber;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "PENDING_REVIEW"; // PENDING_REVIEW, VERIFIED, REJECTED

    @Column(length = 50)
    private String expiry;

    @Column(length = 500)
    private String previewUrl;

    @Column(length = 500)
    private String reviewerNotes;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
