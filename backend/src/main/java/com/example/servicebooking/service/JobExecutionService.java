package com.example.servicebooking.service;

import com.example.servicebooking.dto.DigitalServiceReportDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.BookingRepository;
import com.example.servicebooking.repository.DigitalServiceReportRepository;
import com.example.servicebooking.repository.ServiceChecklistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JobExecutionService {

    private final BookingRepository bookingRepository;
    private final ServiceChecklistRepository checklistRepository;
    private final DigitalServiceReportRepository reportRepository;
    private final NotificationService notificationService;
    private final WarrantyService warrantyService;
    private final CoinService coinService;
    private final InvoiceService invoiceService;

    @Transactional
    public Booking verifyStartOtp(Long bookingId, String otp) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        if (booking.getBookingStatus() != BookingStatus.CONFIRMED && booking.getBookingStatus() != BookingStatus.ACCEPTED) {
            throw new BadRequestException("Booking is not in a startable state: " + booking.getBookingStatus());
        }

        // If booking didn't have OTP seeded, accept or assign
        if (booking.getStartOtp() == null) {
            booking.setStartOtp(otp != null ? otp.trim() : "1234");
        }

        if (!booking.getStartOtp().trim().equals(otp != null ? otp.trim() : "")) {
            throw new BadRequestException("Invalid Customer Start OTP. Please ask customer for the 4-digit start PIN.");
        }

        booking.setStartOtpVerified(true);
        booking.setBookingStatus(BookingStatus.IN_PROGRESS);
        booking = bookingRepository.save(booking);

        notificationService.createNotification(
                booking.getCustomer().getUser(),
                "Service Started",
                "Your service for " + booking.getService().getName() + " has officially started by " + booking.getProvider().getBusinessName(),
                NotificationType.SERVICE_STARTED,
                booking.getId()
        );

        return booking;
    }

    @Transactional(readOnly = true)
    public List<ServiceChecklist> getCategoryChecklist(Long categoryId) {
        return checklistRepository.findByCategoryIdOrderByDisplayOrderAsc(categoryId);
    }

    @Transactional
    public DigitalServiceReportDto submitDigitalReport(Long providerId, Long bookingId, DigitalServiceReportDto dto) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        if (!booking.getProvider().getId().equals(providerId)) {
            throw new BadRequestException("Unauthorized: Booking assigned to another provider");
        }

        DigitalServiceReport report = reportRepository.findByBookingId(bookingId)
                .orElseGet(() -> DigitalServiceReport.builder().booking(booking).build());

        report.setWorkPerformed(dto.getWorkPerformed() != null ? dto.getWorkPerformed() : "Service executed in accordance with platform standards");
        report.setPartsUsed(dto.getPartsUsed() != null ? dto.getPartsUsed() : "Standard service materials");
        report.setTimeSpentMinutes(dto.getTimeSpentMinutes() != null ? dto.getTimeSpentMinutes() : 60);
        report.setBeforeImageUrl(dto.getBeforeImageUrl());
        report.setDuringImageUrl(dto.getDuringImageUrl());
        report.setAfterImageUrl(dto.getAfterImageUrl());
        report.setChecklistCompletedJson(dto.getChecklistCompletedJson());
        report.setProviderSignature(dto.getProviderSignature() != null ? dto.getProviderSignature() : "SIGNED_BY_PROVIDER_" + providerId);
        report.setWarrantyDays(30);

        report = reportRepository.save(report);

        // Ensure completion OTP is present on booking
        if (booking.getCompletionOtp() == null) {
            booking.setCompletionOtp(String.valueOf((int) (1000 + Math.random() * 9000)));
            bookingRepository.save(booking);
        }

        return mapReportToDto(report);
    }

    @Transactional
    public Booking verifyCompletionOtp(Long bookingId, String otp) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        if (booking.getBookingStatus() != BookingStatus.IN_PROGRESS) {
            throw new BadRequestException("Booking is not in progress: " + booking.getBookingStatus());
        }

        if (booking.getCompletionOtp() == null) {
            booking.setCompletionOtp(otp != null ? otp.trim() : "5678");
        }

        if (!booking.getCompletionOtp().trim().equals(otp != null ? otp.trim() : "")) {
            throw new BadRequestException("Invalid Customer Completion OTP. Please ask customer for the completion PIN.");
        }

        booking.setCompletionOtpVerified(true);
        booking.setBookingStatus(BookingStatus.COMPLETED);
        booking.setPaymentStatus(PaymentStatus.PAID);
        booking = bookingRepository.save(booking);

        // 1. Reward Loyalty Coins to customer
        coinService.earnCoinsForCompletedBooking(booking.getCustomer().getId(), booking.getId(), booking.getTotalAmount());

        // 2. Generate Final Invoice
        invoiceService.generateOrUpdateInvoice(booking);

        // 3. Issue Automated 30-Day Warranty Certificate
        warrantyService.issueWarranty(booking, 30);

        // 4. Notify Customer
        notificationService.createNotification(
                booking.getCustomer().getUser(),
                "Service Completed & Verified",
                "Your job #" + booking.getId() + " is completed. 30-day warranty certificate issued & loyalty coins credited!",
                NotificationType.SERVICE_COMPLETED,
                booking.getId()
        );

        return booking;
    }

    @Transactional(readOnly = true)
    public DigitalServiceReportDto getReportByBooking(Long bookingId) {
        DigitalServiceReport report = reportRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found for booking: " + bookingId));
        return mapReportToDto(report);
    }

    private DigitalServiceReportDto mapReportToDto(DigitalServiceReport r) {
        return DigitalServiceReportDto.builder()
                .id(r.getId())
                .bookingId(r.getBooking().getId())
                .serviceName(r.getBooking().getService().getName())
                .customerName(r.getBooking().getCustomer().getUser().getName())
                .providerBusinessName(r.getBooking().getProvider().getBusinessName())
                .workPerformed(r.getWorkPerformed())
                .partsUsed(r.getPartsUsed())
                .timeSpentMinutes(r.getTimeSpentMinutes())
                .beforeImageUrl(r.getBeforeImageUrl())
                .duringImageUrl(r.getDuringImageUrl())
                .afterImageUrl(r.getAfterImageUrl())
                .checklistCompletedJson(r.getChecklistCompletedJson())
                .providerSignature(r.getProviderSignature())
                .customerSignature(r.getCustomerSignature())
                .warrantyDays(r.getWarrantyDays())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
