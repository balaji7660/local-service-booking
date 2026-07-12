package com.localservice.controller;

import com.localservice.dto.ApiResponse;
import com.localservice.model.Payment;
import com.localservice.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/initiate")
    public ResponseEntity<?> initiatePayment(@RequestBody Map<String, Object> request) {
        try {
            Long bookingId = Long.valueOf(request.get("bookingId").toString());
            Double amount = Double.valueOf(request.get("amount").toString());
            String method = (String) request.get("method");
            
            Payment payment = paymentService.initiatePayment(bookingId, amount, method);
            return ResponseEntity.ok(ApiResponse.success("Payment initiated", payment));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/verify/{paymentId}")
    public ResponseEntity<?> verifyPayment(@PathVariable Long paymentId) {
        try {
            Payment payment = paymentService.verifyPayment(paymentId);
            return ResponseEntity.ok(ApiResponse.success("Payment verified", payment));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error: " + e.getMessage()));
        }
    }
}
