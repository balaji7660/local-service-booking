package com.localservice.service;

import com.localservice.model.Booking;
import com.localservice.model.Payment;
import com.localservice.repository.BookingRepository;
import com.localservice.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private BookingRepository bookingRepository;

    public Payment initiatePayment(Long bookingId, Double amount, String method) {
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isEmpty()) {
            throw new RuntimeException("Booking not found");
        }

        Payment payment = new Payment();
        payment.setBooking(bookingOpt.get());
        payment.setAmount(amount);
        payment.setPaymentMethod(method);
        payment.setStatus(Payment.PaymentStatus.PENDING);
        
        return paymentRepository.save(payment);
    }

    public Payment verifyPayment(Long paymentId) {
        Optional<Payment> paymentOpt = paymentRepository.findById(paymentId);
        if (paymentOpt.isEmpty()) {
            throw new RuntimeException("Payment not found");
        }

        Payment payment = paymentOpt.get();
        // Simulate successful payment
        payment.setStatus(Payment.PaymentStatus.SUCCESS);
        payment.setTransactionId("SIM-" + UUID.randomUUID().toString());
        
        Payment savedPayment = paymentRepository.save(payment);

        // Update booking status to PAID
        Booking booking = payment.getBooking();
        booking.setStatus(Booking.BookingStatus.PAID);
        bookingRepository.save(booking);

        return savedPayment;
    }
}
