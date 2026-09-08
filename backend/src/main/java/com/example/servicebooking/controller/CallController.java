package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.CallRecordDto;
import com.example.servicebooking.service.CallService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/calls")
@RequiredArgsConstructor
public class CallController {

    private final CallService callService;

    @PostMapping("/initiate")
    public ResponseEntity<ApiResponse<CallRecordDto>> initiateCall(@RequestBody InitiateCallRequest request) {
        CallRecordDto dto = callService.initiateMaskedCall(
                request.getBookingId(),
                request.getCallerRole() != null ? request.getCallerRole() : "CUSTOMER"
        );
        return ResponseEntity.ok(ApiResponse.success("Secure masked proxy call connected", dto));
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ApiResponse<List<CallRecordDto>>> getCallsForBooking(@PathVariable Long bookingId) {
        List<CallRecordDto> list = callService.getCallsForBooking(bookingId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @Data
    public static class InitiateCallRequest {
        private Long bookingId;
        private String callerRole;
    }
}
