package com.localservice.controller;

import com.localservice.dto.ApiResponse;
import com.localservice.model.User;
import com.localservice.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    // ✅ Register new user
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        try {
            if (userService.getUserByEmail(user.getEmail()).isPresent()) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Email already registered"));
            }
            if (userService.getUserByMobile(user.getMobileNumber()).isPresent()) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Mobile number already registered"));
            }
            User saved = userService.saveUser(user);
            return ResponseEntity.ok(ApiResponse.success("User registered successfully", saved));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error registering user: " + e.getMessage()));
        }
    }

    // ✅ Login user (works with both email or mobile)
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody User loginRequest) {
        try {
            Optional<User> userOpt = Optional.empty();

            // Try email first
            if (loginRequest.getEmail() != null && !loginRequest.getEmail().isEmpty()) {
                userOpt = userService.getUserByEmail(loginRequest.getEmail());
            }
            // Then try mobile number
            else if (loginRequest.getMobileNumber() != null && !loginRequest.getMobileNumber().isEmpty()) {
                userOpt = userService.getUserByMobile(loginRequest.getMobileNumber());
            }

            if (userOpt.isPresent()) {
                User user = userOpt.get();
                if (user.getPassword().equals(loginRequest.getPassword())) {
                    return ResponseEntity.ok(ApiResponse.success("Login successful", user));
                } else {
                    return ResponseEntity.badRequest().body(ApiResponse.error("Invalid password"));
                }
            } else {
                return ResponseEntity.badRequest().body(ApiResponse.error("User not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Login error: " + e.getMessage()));
        }
    }

    // ✅ Get all users
    @GetMapping
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userService.getAllUsers();
            return ResponseEntity.ok(ApiResponse.success("Users retrieved", users));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error loading users: " + e.getMessage()));
        }
    }

    // ✅ Get user by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            Optional<User> userOpt = userService.getUserById(id);
            return userOpt.isPresent()
                    ? ResponseEntity.ok(ApiResponse.success("User found", userOpt.get()))
                    : ResponseEntity.status(404).body(ApiResponse.error("User not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error loading user: " + e.getMessage()));
        }
    }

    // ✅ Update user
    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User userDetails) {
        try {
            Optional<User> userOpt = userService.getUserById(id);
            if (userOpt.isEmpty()) {
                return ResponseEntity.status(404).body(ApiResponse.error("User not found"));
            }
            User existing = userOpt.get();

            // Only update fields if they are provided in the request
            if (userDetails.getName() != null)
                existing.setName(userDetails.getName());
            if (userDetails.getEmail() != null)
                existing.setEmail(userDetails.getEmail());
            if (userDetails.getAddress() != null)
                existing.setAddress(userDetails.getAddress());
            if (userDetails.getLocation() != null)
                existing.setLocation(userDetails.getLocation());

            // Only update password if a new one is provided and not empty
            if (userDetails.getPassword() != null && !userDetails.getPassword().trim().isEmpty()) {
                existing.setPassword(userDetails.getPassword());
            }

            // Mobile number is usually not changeable without verification, but we'll
            // follow previous logic if needed.
            // However, the frontend has it as readonly, so we generally keep it as is.
            if (userDetails.getMobileNumber() != null && !userDetails.getMobileNumber().isEmpty()) {
                existing.setMobileNumber(userDetails.getMobileNumber());
            }

            User saved = userService.saveUser(existing);
            return ResponseEntity.ok(ApiResponse.success("User updated successfully", saved));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error updating user: " + e.getMessage()));
        }
    }

    // ✅ Delete user
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            boolean deleted = userService.deleteUser(id);
            return deleted
                    ? ResponseEntity.ok(ApiResponse.success("User deleted successfully"))
                    : ResponseEntity.status(404).body(ApiResponse.error("User not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error deleting user: " + e.getMessage()));
        }
    }
}
