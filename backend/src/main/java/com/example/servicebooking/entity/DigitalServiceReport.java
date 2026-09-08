package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "digital_service_reports")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DigitalServiceReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;

    @Column(nullable = false, length = 1000)
    private String workPerformed;

    @Column(length = 1000)
    private String partsUsed;

    private Integer timeSpentMinutes;

    private String beforeImageUrl;
    private String duringImageUrl;
    private String afterImageUrl;

    @Column(length = 2000)
    private String checklistCompletedJson;

    @Column(length = 1000)
    private String providerSignature;

    @Column(length = 1000)
    private String customerSignature;

    @Builder.Default
    private Integer warrantyDays = 30;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
