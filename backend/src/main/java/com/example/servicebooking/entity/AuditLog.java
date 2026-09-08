package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs", indexes = {
    @Index(name = "idx_audit_actor", columnList = "actorRole"),
    @Index(name = "idx_audit_action", columnList = "action")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long actorUserId;

    @Column(nullable = false, length = 30)
    private String actorRole; // ADMIN, PROVIDER, SYSTEM

    @Column(nullable = false, length = 100)
    private String action; // e.g. REFUND_APPROVED, DISPUTE_RESOLVED, STATUS_CHANGED, ASSIGNMENT_OVERRIDE

    @Column(nullable = false, length = 100)
    private String targetEntity; // Booking, ProviderProfile, Refund, etc.

    private Long targetEntityId;

    @Column(length = 1000)
    private String details;

    @Column(length = 50)
    private String ipAddress;

    @CreationTimestamp
    private LocalDateTime timestamp;
}
