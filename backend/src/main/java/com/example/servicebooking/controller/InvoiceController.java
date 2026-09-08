package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.InvoiceDto;
import com.example.servicebooking.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ApiResponse<InvoiceDto>> getInvoiceByBooking(@PathVariable Long bookingId) {
        InvoiceDto dto = invoiceService.getInvoiceByBooking(bookingId);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }
}
