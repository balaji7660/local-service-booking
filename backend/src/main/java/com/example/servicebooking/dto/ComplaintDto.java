package com.example.servicebooking.dto;

import com.example.servicebooking.entity.ComplaintStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ComplaintDto {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private Long bookingId;
    private String serviceName;
    @NotBlank(message = "Subject is required")
    private String subject;
    @NotBlank(message = "Description is required")
    private String description;
    private String priority;
    private String assignedTo;
    private String customerPhone;
    private String providerName;
    private String providerPhone;
    private String messagesJson;
    private ComplaintStatus status;
    private String resolution;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
