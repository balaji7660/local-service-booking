package com.localservice.controller;

import com.localservice.dto.ApiResponse;
import com.localservice.model.Booking;
import com.localservice.model.Provider;
import com.localservice.service.BookingService;
import com.localservice.service.ProviderService;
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
    private ProviderService providerService;
    @Autowired
    private BookingService bookingService;
    @Autowired
    private AdminService adminService;
    @Autowired
    private com.localservice.repository.CategoryRepository categoryRepository;
    @Autowired
    private com.localservice.repository.ServiceRepository serviceRepository;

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
            List<Provider> providers = providerService.getAllProviders();
            return ResponseEntity.ok(ApiResponse.success("Providers loaded", providers));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error loading providers: " + e.getMessage()));
        }
    }

    // ✅ User Management
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<com.localservice.model.User> users = userService.getAllUsers();
            return ResponseEntity.ok(ApiResponse.success("Users loaded", users));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error loading users: " + e.getMessage()));
        }
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            Optional<com.localservice.model.User> user = userService.getUserById(id);
            return user.isPresent()
                    ? ResponseEntity.ok(ApiResponse.success("User found", user.get()))
                    : ResponseEntity.status(404).body(ApiResponse.error("User not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error fetching user: " + e.getMessage()));
        }
    }

    @PutMapping("/user/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody com.localservice.model.User userDetails) {
        try {
            Optional<com.localservice.model.User> userOpt = userService.getUserById(id);
            if (userOpt.isEmpty()) {
                return ResponseEntity.status(404).body(ApiResponse.error("User not found"));
            }

            com.localservice.model.User existing = userOpt.get();
            if (userDetails.getName() != null) existing.setName(userDetails.getName());
            if (userDetails.getEmail() != null) existing.setEmail(userDetails.getEmail());
            if (userDetails.getMobileNumber() != null) existing.setMobileNumber(userDetails.getMobileNumber());
            if (userDetails.getAddress() != null) existing.setAddress(userDetails.getAddress());

            com.localservice.model.User saved = userService.saveUser(existing);
            return ResponseEntity.ok(ApiResponse.success("User updated successfully", saved));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error updating user: " + e.getMessage()));
        }
    }

    @DeleteMapping("/user/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            boolean deleted = userService.deleteUser(id);
            return deleted
                    ? ResponseEntity.ok(ApiResponse.success("User deleted successfully"))
                    : ResponseEntity.status(404).body(ApiResponse.error("User not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error deleting user: " + e.getMessage()));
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

    // ✅ Provider deletion
    @DeleteMapping("/provider/{id}")
    public ResponseEntity<?> deleteProvider(@PathVariable Long id) {
        try {
            boolean deleted = providerService.deleteProvider(id);
            return deleted
                    ? ResponseEntity.ok(ApiResponse.success("Provider deleted successfully"))
                    : ResponseEntity.status(404).body(ApiResponse.error("Provider not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error deleting provider: " + e.getMessage()));
        }
    }

    // ✅ Category & Service Management
    @GetMapping("/categories")
    public ResponseEntity<?> getCategories() {
        return ResponseEntity.ok(ApiResponse.success("Categories loaded", categoryRepository.findAll()));
    }

    @PostMapping("/category")
    public ResponseEntity<?> addCategory(@RequestBody com.localservice.model.Category category) {
        return ResponseEntity.ok(ApiResponse.success("Category added", categoryRepository.save(category)));
    }

    @DeleteMapping("/category/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        categoryRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Category deleted"));
    }

    @GetMapping("/services")
    public ResponseEntity<?> getServices() {
        return ResponseEntity.ok(ApiResponse.success("Services loaded", serviceRepository.findAll()));
    }

    @PostMapping("/service")
    public ResponseEntity<?> addService(@RequestBody com.localservice.model.Service service) {
        return ResponseEntity.ok(ApiResponse.success("Service added", serviceRepository.save(service)));
    }

    @DeleteMapping("/service/{id}")
    public ResponseEntity<?> deleteService(@PathVariable Long id) {
        serviceRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Service deleted"));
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
