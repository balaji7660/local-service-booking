package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.ComplaintDto;
import com.example.servicebooking.entity.ComplaintStatus;
import com.example.servicebooking.service.ComplaintService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
@Tag(name = "Complaints", description = "Customer grievances and resolution tracking")
public class ComplaintController {

    private final ComplaintService complaintService;

    @PostMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Raise a support ticket / complaint")
    public ResponseEntity<ApiResponse<ComplaintDto>> createComplaint(
            @PathVariable Long customerId,
            @Valid @RequestBody ComplaintDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Complaint registered", complaintService.createComplaint(customerId, dto)));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Get customer complaints")
    public ResponseEntity<ApiResponse<List<ComplaintDto>>> getCustomerComplaints(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok(complaintService.getCustomerComplaints(customerId)));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT')")
    @Operation(summary = "Get all complaints/tickets (Support & Admin)")
    public ResponseEntity<ApiResponse<List<ComplaintDto>>> getAllComplaints() {
        return ResponseEntity.ok(ApiResponse.ok(complaintService.getAllComplaints()));
    }

    @PatchMapping("/{id}/resolve")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT')")
    @Operation(summary = "Resolve complaint ticket (Support & Admin)")
    public ResponseEntity<ApiResponse<ComplaintDto>> resolveComplaint(
            @PathVariable Long id,
            @RequestParam ComplaintStatus status,
            @RequestParam String resolution) {
        return ResponseEntity.ok(ApiResponse.ok("Complaint resolved", complaintService.resolveComplaint(id, status, resolution)));
    }

    @PostMapping("/{id}/messages")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT', 'CUSTOMER')")
    @Operation(summary = "Append message to support ticket")
    public ResponseEntity<ApiResponse<ComplaintDto>> addMessage(
            @PathVariable Long id,
            @RequestBody String messageJson) {
        return ResponseEntity.ok(ApiResponse.ok("Message sent", complaintService.addMessage(id, messageJson)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT')")
    @Operation(summary = "Update ticket status, priority, or assignee")
    public ResponseEntity<ApiResponse<ComplaintDto>> updateTicket(
            @PathVariable Long id,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String assignedTo,
            @RequestParam(required = false) String resolution) {
        return ResponseEntity.ok(ApiResponse.ok("Ticket updated", complaintService.updateTicket(id, status, priority, assignedTo, resolution)));
    }
}
