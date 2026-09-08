package com.example.servicebooking.dto;

import com.example.servicebooking.entity.RequirementStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceRequirementDto {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private Long categoryId;
    private String categoryName;
    private String title;
    private String description;
    private LocalDate preferredDate;
    private String preferredTimeSlot;
    private BigDecimal maxBudget;
    private String serviceAddress;
    private String city;
    private RequirementStatus status;
    private Long selectedQuotationId;
    private Integer quotationsCount;
    private List<ProviderQuotationDto> quotations;
    private LocalDateTime createdAt;
}
