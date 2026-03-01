package com.localservice.controller;

import com.localservice.dto.ApiResponse;
import com.localservice.model.Booking;
import com.localservice.model.ServiceProvider;
import com.localservice.service.BookingService;
import com.localservice.service.ServiceProviderService;
import com.localservice.service.UserService;
import com.localservice.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserService userService;
    @Autowired
    private ServiceProviderService providerService;
    @Autowired
    private BookingService bookingService;
    @Autowired
    private AdminService adminService;

    // ✅ Admin Login
    @PostMapping("/login")
    public ResponseEntity<?> loginAdmin(@RequestBody Map<String, String> loginRequest) {
        try {
            String username = loginRequest.get("username");
            String password = loginRequest.get("password");

            if (username == null || password == null) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Username and password required"));
            }

            Optional<com.localservice.model.Admin> adminOpt = adminService.loginAdmin(username, password);
            if (adminOpt.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success("Login successful", adminOpt.get()));
            } else {
                return ResponseEntity.badRequest().body(ApiResponse.error("Invalid credentials"));
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Login error: " + e.getMessage()));
        }
    }

    // ✅ Dashboard data
    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboardStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalUsers", userService.getTotalUsers());
            stats.put("totalProviders", providerService.getAllProviders().size());
            stats.put("totalBookings", bookingService.getTotalBookings());
            stats.put("pendingBookings", bookingService.getPendingBookings());
            stats.put("completedBookings", bookingService.getCompletedBookings());
            stats.put("totalRevenue", bookingService.getTotalRevenue());
            return ResponseEntity.ok(ApiResponse.success("Dashboard loaded", stats));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error loading dashboard: " + e.getMessage()));
        }
    }

    // ✅ All providers
    @GetMapping("/providers")
    public ResponseEntity<?> getProviders() {
        try {
            List<ServiceProvider> providers = providerService.getAllProviders();
            return ResponseEntity.ok(ApiResponse.success("Providers loaded", providers));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error loading providers: " + e.getMessage()));
        }
    }

    // ✅ Toggle provider availability
    @PutMapping("/provider/{id}/availability")
    public ResponseEntity<?> updateAvailability(@PathVariable Long id, @RequestParam boolean available) {
        try {
            boolean updated = providerService.updateAvailability(id, available);
            return updated
                    ? ResponseEntity.ok(ApiResponse.success("Provider availability updated"))
                    : ResponseEntity.status(404).body(ApiResponse.error("Provider not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error updating availability: " + e.getMessage()));
        }
    }

    // ✅ Update booking status manually
    @PutMapping("/booking/{id}/status")
    public ResponseEntity<?> updateBookingStatus(@PathVariable Long id, @RequestParam String status) {
        try {
            Booking.BookingStatus newStatus = Booking.BookingStatus.valueOf(status.toUpperCase());
            boolean updated = bookingService.updateBookingStatus(id, newStatus);
            return updated
                    ? ResponseEntity.ok(ApiResponse.success("Booking status updated"))
                    : ResponseEntity.status(404).body(ApiResponse.error("Booking not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error updating status: " + e.getMessage()));
        }
    }
}
