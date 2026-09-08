package com.example.servicebooking.service;

import com.example.servicebooking.dto.*;
import com.example.servicebooking.entity.Booking;
import com.example.servicebooking.entity.BookingStatus;
import com.example.servicebooking.entity.ComplaintStatus;
import com.example.servicebooking.entity.Role;
import com.example.servicebooking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final UserRepository userRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final ServiceOfferingRepository serviceOfferingRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ComplaintRepository complaintRepository;
    private final ReviewRepository reviewRepository;
    private final BookingService bookingService;
    private final ProviderService providerService;

    public AdminDashboardDto getAdminDashboard() {
        long totalCustomers = userRepository.countByRole(Role.CUSTOMER);
        long totalProviders = userRepository.countByRole(Role.PROVIDER);
        long totalServices = serviceOfferingRepository.count();
        long totalBookings = bookingRepository.count();
        long pendingBookings = bookingRepository.countByBookingStatus(BookingStatus.PENDING);
        long completedBookings = bookingRepository.countByBookingStatus(BookingStatus.COMPLETED);
        long cancelledBookings = bookingRepository.countByBookingStatus(BookingStatus.CANCELLED);
        BigDecimal totalRev = paymentRepository.getTotalRevenue();
        long openComplaints = complaintRepository.countByStatus(ComplaintStatus.OPEN);

        List<BookingResponseDto> recentBookings = bookingRepository.findAll().stream()
                .sorted((b1, b2) -> b2.getCreatedAt().compareTo(b1.getCreatedAt()))
                .limit(5)
                .map(bookingService::mapToDto)
                .collect(Collectors.toList());

        List<ProviderProfileDto> recentProviders = providerProfileRepository.findAll().stream()
                .limit(5)
                .map(providerService::mapToDto)
                .collect(Collectors.toList());

        Map<String, Long> categoryBreakdown = new HashMap<>();
        List<Booking> allBookings = bookingRepository.findAll();
        for (Booking b : allBookings) {
            String catName = b.getService().getCategory().getName();
            categoryBreakdown.put(catName, categoryBreakdown.getOrDefault(catName, 0L) + 1);
        }

        return AdminDashboardDto.builder()
                .totalCustomers(totalCustomers)
                .totalProviders(totalProviders)
                .totalServices(totalServices)
                .totalBookings(totalBookings)
                .pendingBookings(pendingBookings)
                .completedBookings(completedBookings)
                .cancelledBookings(cancelledBookings)
                .totalRevenue(totalRev != null ? totalRev : BigDecimal.ZERO)
                .openComplaints(openComplaints)
                .recentBookings(recentBookings)
                .recentProviders(recentProviders)
                .bookingsByCategory(categoryBreakdown)
                .build();
    }

    public ProviderDashboardDto getProviderDashboard(Long providerId) {
        List<Booking> bookings = bookingRepository.findByProviderIdOrderByBookingDateDescStartTimeDesc(providerId);

        LocalDate today = LocalDate.now();
        long todayCount = bookings.stream().filter(b -> b.getBookingDate().equals(today)).count();
        long pendingCount = bookings.stream().filter(b -> b.getBookingStatus() == BookingStatus.PENDING).count();
        long completedCount = bookings.stream().filter(b -> b.getBookingStatus() == BookingStatus.COMPLETED).count();

        BigDecimal earnings = bookings.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.COMPLETED)
                .map(Booking::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Double avgRating = reviewRepository.getAverageRatingForProvider(providerId);
        Integer reviewCount = reviewRepository.countReviewsForProvider(providerId);

        List<BookingResponseDto> todayBookings = bookings.stream()
                .filter(b -> b.getBookingDate().equals(today))
                .map(bookingService::mapToDto)
                .collect(Collectors.toList());

        List<BookingResponseDto> pendingRequests = bookings.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.PENDING)
                .map(bookingService::mapToDto)
                .collect(Collectors.toList());

        List<ReviewResponseDto> recentReviews = reviewRepository.findByProviderIdOrderByCreatedAtDesc(providerId).stream()
                .limit(5)
                .map(r -> ReviewResponseDto.builder()
                        .id(r.getId())
                        .bookingId(r.getBooking() != null ? r.getBooking().getId() : null)
                        .customerId(r.getCustomer().getId())
                        .customerName(r.getCustomer().getUser().getName())
                        .customerAvatarUrl(r.getCustomer().getUser().getAvatarUrl())
                        .providerId(providerId)
                        .rating(r.getRating())
                        .comment(r.getComment())
                        .providerReply(r.getProviderReply())
                        .createdAt(r.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        return ProviderDashboardDto.builder()
                .todayBookingsCount(todayCount)
                .pendingRequestsCount(pendingCount)
                .completedBookingsCount(completedCount)
                .totalEarnings(earnings)
                .averageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 5.0)
                .reviewCount(reviewCount != null ? reviewCount : 0)
                .todayBookings(todayBookings)
                .pendingRequests(pendingRequests)
                .recentReviews(recentReviews)
                .build();
    }

    public CustomerDashboardDto getCustomerDashboard(Long customerId) {
        List<Booking> bookings = bookingRepository.findByCustomerIdOrderByBookingDateDescStartTimeDesc(customerId);

        long totalBookings = bookings.size();
        long upcomingBookings = bookings.stream()
                .filter(b -> (b.getBookingStatus() == BookingStatus.CONFIRMED || b.getBookingStatus() == BookingStatus.ACCEPTED) && !b.getBookingDate().isBefore(LocalDate.now()))
                .count();
        long completedBookings = bookings.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.COMPLETED)
                .count();
        long pendingBookings = bookings.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.PENDING)
                .count();

        List<BookingResponseDto> recentBookings = bookings.stream()
                .limit(5)
                .map(bookingService::mapToDto)
                .collect(Collectors.toList());

        ProviderSearchFilterDto filter = new ProviderSearchFilterDto();
        filter.setMinRating(4.5);
        List<ProviderProfileDto> recommended = providerService.searchNearbyProviders(filter).stream()
                .limit(4)
                .collect(Collectors.toList());

        return CustomerDashboardDto.builder()
                .totalBookings(totalBookings)
                .upcomingBookings(upcomingBookings)
                .completedBookings(completedBookings)
                .pendingBookings(pendingBookings)
                .recentBookings(recentBookings)
                .recommendedProviders(recommended)
                .build();
    }
}
