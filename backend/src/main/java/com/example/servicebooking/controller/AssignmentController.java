package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.BookingAssignmentDto;
import com.example.servicebooking.service.AssignmentEngineService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentEngineService assignmentEngineService;

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ApiResponse<List<BookingAssignmentDto>>> getAssignments(@PathVariable Long bookingId) {
        List<BookingAssignmentDto> list = assignmentEngineService.getAssignmentsForBooking(bookingId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/admin-assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BookingAssignmentDto>> manualAdminAssign(@RequestBody AdminAssignRequest request) {
        BookingAssignmentDto dto = assignmentEngineService.manualAdminAssign(
                request.getBookingId(),
                request.getProviderId(),
                request.getReason()
        );
        return ResponseEntity.ok(ApiResponse.success("Provider assigned by Admin", dto));
    }

    @Data
    public static class AdminAssignRequest {
        private Long bookingId;
        private Long providerId;
        private String reason;
    }
}
