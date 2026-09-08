package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "marketing_campaigns")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MarketingCampaign {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 50)
    private String type; // Seasonal, Acquisition, Peak

    @Column(nullable = false, length = 100)
    private String category;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "RUNNING"; // RUNNING, PAUSED, SCHEDULED, ENDED

    @Column(length = 50)
    private String couponCode;

    @Column(length = 100)
    private String discount;

    @Column(length = 50)
    private String reach;

    @Builder.Default
    private Integer conversions = 0;

    @Column(precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal revenueGenerated = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal discountCost = BigDecimal.ZERO;

    @Column(length = 50)
    private String roi;

    @Column(length = 50)
    private String startDate;

    @Column(length = 50)
    private String endDate;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
