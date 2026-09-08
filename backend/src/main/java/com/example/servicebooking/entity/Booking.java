package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "bookings", indexes = {
    @Index(name = "idx_booking_customer", columnList = "customer_id"),
    @Index(name = "idx_booking_provider", columnList = "provider_id"),
    @Index(name = "idx_booking_date", columnList = "bookingDate, startTime")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private CustomerProfile customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "provider_id", nullable = false)
    private ProviderProfile provider;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id", nullable = false)
    private ServiceOffering service;

    @Column(nullable = false)
    private LocalDate bookingDate;

    @Column(nullable = false)
    private LocalTime startTime;

    @Column(nullable = false)
    private LocalTime endTime;

    @Column(nullable = false, length = 300)
    private String serviceAddress;

    private String customerNotes;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Builder.Default
    private Boolean isEmergency = false;

    @Column(precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal emergencyFee = BigDecimal.ZERO;

    @Builder.Default
    private Integer coinsUsed = 0;

    @Column(precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal coinsDiscount = BigDecimal.ZERO;

    @Column(precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal additionalChargesAmount = BigDecimal.ZERO;

    @Column(length = 20)
    @Builder.Default
    private String assignmentType = "MANUAL"; // MANUAL or AUTO_ASSIGN

    @Column(length = 6)
    private String startOtp;

    @Column(length = 6)
    private String completionOtp;

    @Builder.Default
    private Boolean startOtpVerified = false;

    @Builder.Default
    private Boolean completionOtpVerified = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private BookingStatus bookingStatus = BookingStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL)
    private Payment payment;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL)
    private Review review;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL)
    private Invoice invoice;

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private java.util.List<AdditionalCharge> additionalCharges = new java.util.ArrayList<>();

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private java.util.List<BookingAssignment> assignments = new java.util.ArrayList<>();

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private java.util.List<ServiceEvidence> evidenceFiles = new java.util.ArrayList<>();

    @Column(length = 30)
    @Builder.Default
    private String evidenceApprovalStatus = "PENDING_EVIDENCE";
    // PENDING_EVIDENCE, AWAITING_CUSTOMER_APPROVAL, CUSTOMER_APPROVED, COMPLETION_DISPUTED, REWORK_REQUESTED

    @Column(length = 500)
    private String completionDisputeReason;

    private LocalDateTime completionApprovedAt;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
