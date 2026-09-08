package com.example.servicebooking.service;

import com.example.servicebooking.dto.BookingAssignmentDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.BookingAssignmentRepository;
import com.example.servicebooking.repository.BookingRepository;
import com.example.servicebooking.repository.ProviderProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssignmentEngineService {

    private final BookingRepository bookingRepository;
    private final ProviderProfileRepository providerRepository;
    private final BookingAssignmentRepository assignmentRepository;
    private final DistanceCalculationService distanceService;
    private final NotificationService notificationService;

    @Transactional
    public ProviderProfile autoAssignBestProvider(Booking booking, Double customerLat, Double customerLon) {
        log.info("Running auto-assignment engine for Booking #{} in service: {}", booking.getId(), booking.getService().getName());

        Long categoryId = booking.getService().getCategory().getId();
        List<ProviderProfile> verifiedPros = providerRepository.findByVerificationStatus(VerificationStatus.VERIFIED)
                .stream()
                .filter(p -> p.getServices().stream().anyMatch(s -> s.getCategory().getId().equals(categoryId)))
                .collect(Collectors.toList());

        if (verifiedPros.isEmpty()) {
            // Fallback to any verified provider
            verifiedPros = providerRepository.findByVerificationStatus(VerificationStatus.VERIFIED);
        }

        if (verifiedPros.isEmpty()) {
            throw new IllegalStateException("No eligible verified service providers currently available in this category.");
        }

        // Rank by multi-factor score
        final double refLat = customerLat != null ? customerLat : 17.3850;
        final double refLon = customerLon != null ? customerLon : 78.4867;

        ProviderProfile bestProvider = verifiedPros.stream()
                .max(Comparator.comparingDouble(p -> calculateRankingScore(p, refLat, refLon)))
                .orElse(verifiedPros.get(0));

        double score = calculateRankingScore(bestProvider, refLat, refLon);

        BookingAssignment assignment = BookingAssignment.builder()
                .booking(booking)
                .provider(bestProvider)
                .status(AssignmentStatus.ACCEPTED)
                .rankingScore(Math.round(score * 100.0) / 100.0)
                .offeredAt(LocalDateTime.now())
                .respondedAt(LocalDateTime.now())
                .build();
        assignmentRepository.save(assignment);

        booking.setProvider(bestProvider);
        booking.setAssignmentType("AUTO_ASSIGN");
        booking.setBookingStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        // Notify provider of new auto-assignment
        notificationService.createNotification(
                bestProvider.getUser(),
                "New Job Auto-Assigned! ⚡",
                "Booking #" + booking.getId() + " (" + booking.getService().getName() + ") has been assigned to you based on your location and rating.",
                NotificationType.BOOKING,
                booking.getId()
        );

        return bestProvider;
    }

    @Transactional
    public BookingAssignmentDto manualAdminAssign(Long bookingId, Long providerId, String adminReason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        ProviderProfile provider = providerRepository.findById(providerId)
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found: " + providerId));

        BookingAssignment assignment = BookingAssignment.builder()
                .booking(booking)
                .provider(provider)
                .status(AssignmentStatus.MANUALLY_ASSIGNED)
                .rankingScore(5.0)
                .offeredAt(LocalDateTime.now())
                .respondedAt(LocalDateTime.now())
                .rejectionReason(adminReason)
                .build();
        BookingAssignment saved = assignmentRepository.save(assignment);

        booking.setProvider(provider);
        booking.setBookingStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        notificationService.createNotification(
                provider.getUser(),
                "Booking Assigned by Admin 🛡️",
                "Admin assigned Booking #" + booking.getId() + " (" + booking.getService().getName() + ") to you. Reason: " + (adminReason != null ? adminReason : "Dispatch optimization"),
                NotificationType.BOOKING,
                booking.getId()
        );

        return mapToDto(saved);
    }

    public List<BookingAssignmentDto> getAssignmentsForBooking(Long bookingId) {
        return assignmentRepository.findByBookingId(bookingId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private double calculateRankingScore(ProviderProfile p, double cLat, double cLon) {
        double distKm = distanceService.calculateDistanceKm(cLat, cLon, p.getLatitude(), p.getLongitude());
        double distScore = Math.max(0.0, 5.0 - (distKm / 10.0)); // closer distance gets up to 5.0
        double ratingScore = p.getRating() != null ? p.getRating() : 4.5;
        double expScore = Math.min(5.0, (p.getExperienceYears() != null ? p.getExperienceYears() : 2) * 0.5);

        return (distScore * 0.4) + (ratingScore * 0.4) + (expScore * 0.2);
    }

    private BookingAssignmentDto mapToDto(BookingAssignment a) {
        return BookingAssignmentDto.builder()
                .id(a.getId())
                .bookingId(a.getBooking().getId())
                .providerId(a.getProvider().getId())
                .providerBusinessName(a.getProvider().getBusinessName())
                .status(a.getStatus())
                .rankingScore(a.getRankingScore())
                .rejectionReason(a.getRejectionReason())
                .offeredAt(a.getOfferedAt())
                .respondedAt(a.getRespondedAt())
                .build();
    }
}
