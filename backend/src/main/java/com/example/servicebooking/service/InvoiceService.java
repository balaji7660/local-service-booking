package com.example.servicebooking.service;

import com.example.servicebooking.dto.InvoiceDto;
import com.example.servicebooking.entity.Booking;
import com.example.servicebooking.entity.Invoice;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.BookingRepository;
import com.example.servicebooking.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final BookingRepository bookingRepository;

    @Transactional
    public Invoice generateOrUpdateInvoice(Booking booking) {
        return invoiceRepository.findByBookingId(booking.getId())
                .map(existing -> {
                    existing.setAdditionalChargesAmount(booking.getAdditionalChargesAmount() != null ? booking.getAdditionalChargesAmount() : BigDecimal.ZERO);
                    existing.setTotalAmount(booking.getTotalAmount());
                    existing.setPaymentStatus(booking.getPaymentStatus().name());
                    return invoiceRepository.save(existing);
                })
                .orElseGet(() -> {
                    BigDecimal base = booking.getService().getPrice();
                    BigDecimal extra = booking.getAdditionalChargesAmount() != null ? booking.getAdditionalChargesAmount() : BigDecimal.ZERO;
                    BigDecimal emerg = booking.getEmergencyFee() != null ? booking.getEmergencyFee() : BigDecimal.ZERO;
                    BigDecimal coinsDisc = booking.getCoinsDiscount() != null ? booking.getCoinsDiscount() : BigDecimal.ZERO;

                    Invoice inv = Invoice.builder()
                            .invoiceNumber("INV-2026-" + String.format("%05d", booking.getId()))
                            .booking(booking)
                            .baseAmount(base)
                            .additionalChargesAmount(extra)
                            .emergencyFee(emerg)
                            .travelFee(BigDecimal.ZERO)
                            .couponDiscount(BigDecimal.ZERO)
                            .coinsDiscount(coinsDisc)
                            .platformFee(new BigDecimal("20.00"))
                            .taxAmount(new BigDecimal("36.00"))
                            .totalAmount(booking.getTotalAmount())
                            .paymentMethod(booking.getPayment() != null ? booking.getPayment().getPaymentMethod().name() : "UPI_DEMO")
                            .paymentStatus(booking.getPaymentStatus().name())
                            .build();
                    return invoiceRepository.save(inv);
                });
    }

    @Transactional
    public InvoiceDto getInvoiceByBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        Invoice invoice = invoiceRepository.findByBookingId(bookingId)
                .orElseGet(() -> generateOrUpdateInvoice(booking));

        return InvoiceDto.builder()
                .id(invoice.getId())
                .invoiceNumber(invoice.getInvoiceNumber())
                .bookingId(booking.getId())
                .serviceName(booking.getService().getName())
                .customerName(booking.getCustomer().getUser().getName())
                .customerAddress(booking.getServiceAddress())
                .providerBusinessName(booking.getProvider().getBusinessName())
                .baseAmount(invoice.getBaseAmount())
                .additionalChargesAmount(invoice.getAdditionalChargesAmount())
                .emergencyFee(invoice.getEmergencyFee())
                .travelFee(invoice.getTravelFee())
                .couponDiscount(invoice.getCouponDiscount())
                .coinsDiscount(invoice.getCoinsDiscount())
                .platformFee(invoice.getPlatformFee())
                .taxAmount(invoice.getTaxAmount())
                .totalAmount(invoice.getTotalAmount())
                .paymentMethod(invoice.getPaymentMethod())
                .paymentStatus(invoice.getPaymentStatus())
                .issuedAt(invoice.getIssuedAt())
                .build();
    }
}
