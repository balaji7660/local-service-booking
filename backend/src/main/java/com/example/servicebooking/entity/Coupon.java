package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "coupons")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 50)
    private String type; // Flat Discount, Category Specific, Loyalty Tier

    @Column(nullable = false, length = 100)
    private String val; // "₹100 OFF", "15% OFF"

    @Column(precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal minOrder = BigDecimal.ZERO;

    @Builder.Default
    private Integer usageCount = 0;

    @Builder.Default
    private Integer maxUsage = 1000;

    private LocalDate expiryDate;

    @Builder.Default
    private Boolean active = true;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
