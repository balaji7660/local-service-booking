package com.example.servicebooking.dto;

import lombok.Data;

@Data
public class ProviderSearchFilterDto {
    private String query;
    private Long categoryId;
    private String city;
    private Double latitude;
    private Double longitude;
    private Double maxDistanceKm = 50.0;
    private Double minRating;
    private Double minPrice;
    private Double maxPrice;
    private String sortBy = "distance"; // "distance", "rating", "price", "experience"
    private Boolean availableToday;
}
