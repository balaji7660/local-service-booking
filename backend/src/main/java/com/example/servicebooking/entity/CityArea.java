package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "city_areas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CityArea {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String cityName;

    @Column(nullable = false)
    private String areaName;

    @Column(nullable = false)
    private String pincode;

    @Column(nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal surgeMultiplier = BigDecimal.ONE;

    @Builder.Default
    private Boolean isActive = true;
}
