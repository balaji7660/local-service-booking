package com.example.servicebooking;

import com.example.servicebooking.dto.BookingRequestDto;
import com.example.servicebooking.dto.BookingResponseDto;
import com.example.servicebooking.dto.PaymentRequestDto;
import com.example.servicebooking.dto.PaymentResponseDto;
import com.example.servicebooking.entity.BookingStatus;
import com.example.servicebooking.entity.PaymentMethod;
import com.example.servicebooking.entity.PaymentStatus;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.repository.ServiceOfferingRepository;
import com.example.servicebooking.service.BookingService;
import com.example.servicebooking.service.PaymentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("h2")
public class BookingLifecycleIntegrationTest {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private CustomerProfileRepository customerProfileRepository;

    @Autowired
    private ProviderProfileRepository providerProfileRepository;

    @Autowired
    private ServiceOfferingRepository serviceOfferingRepository;

    @Test
    void testCompleteBookingLifecycleFlow() {
        Long customerId = customerProfileRepository.findAll().get(0).getId();
        Long providerId = providerProfileRepository.findAll().get(0).getId();
        Long serviceId = serviceOfferingRepository.findAll().get(0).getId();

        // Step 1: Customer creates a booking
        BookingRequestDto req = new BookingRequestDto();
        req.setProviderId(providerId);
        req.setServiceId(serviceId);
        req.setBookingDate(LocalDate.now().plusDays(1));
        req.setStartTime(LocalTime.of(10, 0));
        req.setServiceAddress("Flat 402, Hightech Residency, Madhapur");
        req.setPaymentMethod("UPI_DEMO");
        req.setCustomerNotes("Please test fan speed regulator during service.");

        BookingResponseDto created = bookingService.createBooking(customerId, req);
        assertNotNull(created.getId());
        assertEquals(BookingStatus.CONFIRMED, created.getBookingStatus());
        assertEquals(PaymentStatus.PAID, created.getPaymentStatus());

        // Step 2: Provider accepts booking
        BookingResponseDto accepted = bookingService.updateBookingStatus(created.getId(), BookingStatus.ACCEPTED, "Accepted by master technician");
        assertEquals(BookingStatus.ACCEPTED, accepted.getBookingStatus());

        // Step 3: Provider starts service
        BookingResponseDto inProgress = bookingService.updateBookingStatus(created.getId(), BookingStatus.IN_PROGRESS, "Technician arrived on site");
        assertEquals(BookingStatus.IN_PROGRESS, inProgress.getBookingStatus());

        // Step 4: Provider completes service
        BookingResponseDto completed = bookingService.updateBookingStatus(created.getId(), BookingStatus.COMPLETED, "Service execution completed successfully");
        assertEquals(BookingStatus.COMPLETED, completed.getBookingStatus());

        // Step 5: Verify payment record via PaymentService
        PaymentResponseDto paymentRes = paymentService.getPaymentByBooking(created.getId());
        assertNotNull(paymentRes.getId());
        assertEquals(PaymentStatus.PAID, paymentRes.getPaymentStatus());
        assertNotNull(paymentRes.getTransactionId());
    }
}


