package com.localservice.service;

import com.localservice.model.Booking;
import com.localservice.model.Booking.BookingStatus;
import com.localservice.model.Provider;
import com.localservice.repository.BookingRepository;
import com.localservice.repository.ProviderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ProviderRepository providerRepository;

    public Booking createBooking(Booking booking) {
        return bookingRepository.save(booking);
    }

    public Optional<Booking> getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId);
    }

    public Booking updateBooking(Booking booking) {
        return bookingRepository.save(booking);
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Booking> getProviderBookings(Long providerId) {
        return bookingRepository.findByProviderProviderIdOrderByCreatedAtDesc(providerId);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAllWithEagerRelationships();
    }

    public boolean updateBookingStatus(Long bookingId, BookingStatus status) {
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isPresent()) {
            Booking booking = bookingOpt.get();
            booking.setStatus(status);
            bookingRepository.save(booking);
            return true;
        }
        return false;
    }

    public boolean addReview(Long bookingId, Integer rating, String review) {
        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isEmpty())
            return false;

        Booking booking = bookingOpt.get();
        booking.setUserRating(rating);
        booking.setUserReview(review);
        booking.setStatus(BookingStatus.COMPLETED);

        Provider provider = booking.getProvider();
        if (provider != null) {
            int totalRatings = provider.getTotalRatings() != null ? provider.getTotalRatings() : 0;
            double currentAvg = provider.getAverageRating() != null ? provider.getAverageRating() : 0.0;
            double newAvg = ((currentAvg * totalRatings) + rating) / (totalRatings + 1);

            provider.setAverageRating(Math.round(newAvg * 100.0) / 100.0);
            provider.setTotalRatings(totalRatings + 1);
            providerRepository.save(provider);
        }

        bookingRepository.save(booking);
        return true;
    }

    public long getTotalBookings() {
        return bookingRepository.count();
    }

    public long getPendingBookings() {
        return bookingRepository.countByStatus(BookingStatus.PENDING);
    }

    public long getCompletedBookings() {
        return bookingRepository.countByStatus(BookingStatus.COMPLETED);
    }

    public Double getTotalRevenue() {
        Double revenue = bookingRepository.getTotalRevenue();
        return revenue != null ? revenue : 0.0;
    }
}
