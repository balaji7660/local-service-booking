package com.example.servicebooking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceOfferingDto {
    private Long id;
    private Long providerId;
    private String providerBusinessName;
    @NotNull(message = "Category ID is required")
    private Long categoryId;
    private String categoryName;
    private String categoryIcon;
    @NotBlank(message = "Service name is required")
    private String name;
    private String description;
    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    private BigDecimal price;
    @Builder.Default
    private Integer durationMinutes = 60;
    private Boolean active;
}
