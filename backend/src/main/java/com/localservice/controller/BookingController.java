package com.localservice.controller;

import com.localservice.dto.ApiResponse;
import com.localservice.dto.BookingRequest;
import com.localservice.model.Booking;
import com.localservice.model.Provider;
import com.localservice.model.User;
import com.localservice.service.BookingService;
import com.localservice.service.ProviderService;
import com.localservice.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    @Autowired
    private BookingService bookingService;
    @Autowired
    private UserService userService;
    @Autowired
    private ProviderService providerService;

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request) {
        try {
            Optional<User> userOpt = userService.getUserById(request.getUserId());
            Optional<Provider> providerOpt = providerService.getProviderById(request.getProviderId());

            if (userOpt.isEmpty() || providerOpt.isEmpty()) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Invalid user or provider"));
            }

            Booking booking = new Booking();
            booking.setUser(userOpt.get());
            booking.setProvider(providerOpt.get());
            booking.setServiceType(request.getServiceType());
            booking.setBookingDateTime(request.getBookingDateTime());
            booking.setTotalAmount(request.getTotalAmount());
            booking.setAddress(request.getAddress());
            booking.setSpecialInstructions(request.getSpecialInstructions());
            booking.setStatus(Booking.BookingStatus.PENDING);

            Booking savedBooking = bookingService.createBooking(booking);
            return ResponseEntity.ok(ApiResponse.success("Booking created successfully", savedBooking));

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error creating booking: " + e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserBookings(@PathVariable Long userId) {
        try {
            List<Booking> bookings = bookingService.getUserBookings(userId);
            return ResponseEntity.ok(ApiResponse.success("User bookings retrieved", bookings));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error fetching user bookings: " + e.getMessage()));
        }
    }

    @GetMapping("/provider/{providerId}")
    public ResponseEntity<?> getProviderBookings(@PathVariable Long providerId) {
        try {
            List<Booking> bookings = bookingService.getProviderBookings(providerId);
            return ResponseEntity.ok(ApiResponse.success("Provider bookings retrieved", bookings));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error fetching provider bookings: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllBookings() {
        try {
            List<Booking> bookings = bookingService.getAllBookings();
            return ResponseEntity.ok(ApiResponse.success("All bookings retrieved", bookings));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error fetching all bookings: " + e.getMessage()));
        }
    }

    @PutMapping("/{bookingId}/status")
    public ResponseEntity<?> updateBookingStatus(@PathVariable Long bookingId,
            @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            if (status == null)
                return ResponseEntity.badRequest().body(ApiResponse.error("Missing status"));

            Booking.BookingStatus newStatus = Booking.BookingStatus.valueOf(status.toUpperCase());
            boolean updated = bookingService.updateBookingStatus(bookingId, newStatus);

            return updated
                    ? ResponseEntity.ok(ApiResponse.success("Booking status updated successfully"))
                    : ResponseEntity.status(404).body(ApiResponse.error("Booking not found"));

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error updating status: " + e.getMessage()));
        }
    }

    @PutMapping("/{bookingId}/review")
    public ResponseEntity<?> addReview(@PathVariable Long bookingId, @RequestBody Map<String, Object> request) {
        try {
            Integer rating = (Integer) request.get("rating");
            String review = (String) request.get("review");
            if (rating == null)
                return ResponseEntity.badRequest().body(ApiResponse.error("Missing rating"));

            boolean updated = bookingService.addReview(bookingId, rating, review);
            return updated
                    ? ResponseEntity.ok(ApiResponse.success("Review added successfully"))
                    : ResponseEntity.status(404).body(ApiResponse.error("Booking not found"));

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error adding review: " + e.getMessage()));
        }
    }
}
