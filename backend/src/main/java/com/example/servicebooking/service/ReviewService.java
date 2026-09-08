package com.example.servicebooking.service;

import com.example.servicebooking.dto.ReviewRequestDto;
import com.example.servicebooking.dto.ReviewResponseDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.BookingRepository;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final NotificationService notificationService;

    @Transactional
    public ReviewResponseDto createReview(Long customerId, ReviewRequestDto dto) {
        Booking booking = bookingRepository.findById(dto.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + dto.getBookingId()));

        if (!booking.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("You can only review your own bookings");
        }

        if (booking.getBookingStatus() != BookingStatus.COMPLETED) {
            throw new BadRequestException("You can only review completed services");
        }

        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new BadRequestException("A review has already been submitted for this booking");
        }

        ProviderProfile provider = booking.getProvider();

        Review review = Review.builder()
                .booking(booking)
                .customer(booking.getCustomer())
                .provider(provider)
                .rating(dto.getRating())
                .comment(dto.getComment())
                .build();

        review = reviewRepository.save(review);
        booking.setReview(review);
        bookingRepository.save(booking);

        // Recalculate Provider Rating and Review Count
        Double avgRating = reviewRepository.getAverageRatingForProvider(provider.getId());
        Integer count = reviewRepository.countReviewsForProvider(provider.getId());

        provider.setRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 5.0);
        provider.setReviewCount(count != null ? count : 0);
        providerProfileRepository.save(provider);

        // Notify provider of new review
        notificationService.createNotification(
                provider.getUser(),
                "New " + dto.getRating() + "★ Review Received!",
                booking.getCustomer().getUser().getName() + " left a review: \"" + (dto.getComment() != null ? dto.getComment() : "Great service!") + "\"",
                NotificationType.NEW_REVIEW,
                booking.getId()
        );

        return mapToDto(review);
    }

    public List<ReviewResponseDto> getReviewsForProvider(Long providerId) {
        return reviewRepository.findByProviderIdOrderByCreatedAtDesc(providerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReviewResponseDto replyToReview(Long reviewId, Long providerId, String reply) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with ID: " + reviewId));

        if (!review.getProvider().getId().equals(providerId)) {
            throw new BadRequestException("You can only reply to reviews for your business");
        }

        review.setProviderReply(reply);
        review = reviewRepository.save(review);

        notificationService.createNotification(
                review.getCustomer().getUser(),
                "Provider Replied to Your Review",
                review.getProvider().getBusinessName() + " replied: \"" + reply + "\"",
                NotificationType.SYSTEM,
                review.getBooking().getId()
        );

        return mapToDto(review);
    }

    public ReviewResponseDto mapToDto(Review review) {
        return ReviewResponseDto.builder()
                .id(review.getId())
                .bookingId(review.getBooking() != null ? review.getBooking().getId() : null)
                .customerId(review.getCustomer().getId())
                .customerName(review.getCustomer().getUser().getName())
                .customerAvatarUrl(review.getCustomer().getUser().getAvatarUrl())
                .providerId(review.getProvider().getId())
                .providerBusinessName(review.getProvider().getBusinessName())
                .rating(review.getRating())
                .comment(review.getComment())
                .providerReply(review.getProviderReply())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
