package com.example.servicebooking.dto;

import com.example.servicebooking.entity.VerificationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProviderProfileDto {
    private Long id;
    private Long userId;
    private String name;
    private String email;
    private String businessName;
    private String description;
    private String phone;
    private String avatarUrl;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private Double latitude;
    private Double longitude;
    private Double rating;
    private Integer reviewCount;
    private Integer experienceYears;
    private VerificationStatus verificationStatus;
    private Double serviceRadiusKm;
    private Double distanceKm; // Computed dynamically relative to search location
    private List<ServiceOfferingDto> services;
    private List<ProviderAvailabilityDto> availabilities;
}
