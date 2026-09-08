package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "call_records")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CallRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @Column(nullable = false, length = 20)
    private String callerRole; // CUSTOMER, PROVIDER

    @Column(nullable = false, length = 20)
    private String receiverRole; // PROVIDER, CUSTOMER

    @Column(length = 30)
    private String maskedCallerNumber; // e.g. +91 1800-PRO-01

    @Column(length = 30)
    private String maskedReceiverNumber; // e.g. +91 1800-PRO-02

    private Integer durationSeconds;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String callStatus = "COMPLETED"; // CONNECTED, MISSED, FAILED, COMPLETED

    @Builder.Default
    private Boolean recordingConsentNotified = true;

    @CreationTimestamp
    private LocalDateTime initiatedAt;

    private LocalDateTime endedAt;
}
