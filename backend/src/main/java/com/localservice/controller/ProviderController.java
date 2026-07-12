package com.localservice.controller;

import com.localservice.dto.ApiResponse;
import com.localservice.model.Provider;
import com.localservice.service.ProviderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/providers")
@CrossOrigin(origins = "*")
public class ProviderController {

    @Autowired
    private ProviderService providerService;

    // ✅ Create or update provider
    @PostMapping
    public ResponseEntity<?> saveProvider(@RequestBody Provider provider) {
        try {
            Provider saved = providerService.saveProvider(provider);
            return ResponseEntity.ok(ApiResponse.success("Provider saved successfully", saved));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error saving provider: " + e.getMessage()));
        }
    }

    // ✅ Provider Login (using mobile number + password)
    @PostMapping("/login")
    public ResponseEntity<?> loginProvider(@RequestBody Provider loginRequest) {
        try {
            Optional<Provider> providerOpt = providerService.getProviderByMobile(loginRequest.getMobileNumber());

            if (providerOpt.isPresent()) {
                Provider provider = providerOpt.get();

                if (provider.getPassword().equals(loginRequest.getPassword())) {
                    return ResponseEntity.ok(ApiResponse.success("Login successful", provider));
                } else {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("Invalid password"));
                }
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("User not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Login error: " + e.getMessage()));
        }
    }

    // ✅ Get provider by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getProviderById(@PathVariable Long id) {
        try {
            Optional<Provider> provider = providerService.getProviderById(id);
            return provider.isPresent()
                    ? ResponseEntity.ok(ApiResponse.success("Provider found", provider.get()))
                    : ResponseEntity.status(404)
                            .body(ApiResponse.error("Provider not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error fetching provider: " + e.getMessage()));
        }
    }

    // ✅ Get all providers
    @GetMapping
    public ResponseEntity<?> getAllProviders() {
        try {
            List<Provider> providers = providerService.getAllProviders();
            return ResponseEntity.ok(ApiResponse.success("Providers retrieved", providers));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error fetching providers: " + e.getMessage()));
        }
    }

    // ✅ Get all available providers
    @GetMapping("/available")
    public ResponseEntity<?> getAvailableProviders() {
        try {
            List<Provider> available = providerService.getAvailableProviders();
            return ResponseEntity.ok(ApiResponse.success("Available providers retrieved", available));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error fetching available providers: " + e.getMessage()));
        }
    }

    // ✅ Search providers
    @GetMapping("/search")
    public ResponseEntity<?> searchProviders(@RequestParam("keyword") String keyword) {
        try {
            List<Provider> results = providerService.searchProviders(keyword);
            return ResponseEntity.ok(ApiResponse.success("Search results", results));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error searching providers: " + e.getMessage()));
        }
    }

    // ✅ Update availability
    @PutMapping("/{id}/availability")
    public ResponseEntity<?> updateAvailability(
            @PathVariable Long id,
            @RequestParam boolean available) {
        try {
            boolean updated = providerService.updateAvailability(id, available);
            return updated
                    ? ResponseEntity.ok(ApiResponse.success("Provider availability updated"))
                    : ResponseEntity.status(404)
                            .body(ApiResponse.error("Provider not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error updating availability: " + e.getMessage()));
        }
    }

    // ✅ Delete provider
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProvider(@PathVariable Long id) {
        try {
            boolean deleted = providerService.deleteProvider(id);
            return deleted
                    ? ResponseEntity.ok(ApiResponse.success("Provider deleted successfully"))
                    : ResponseEntity.status(404)
                            .body(ApiResponse.error("Provider not found"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error deleting provider: " + e.getMessage()));
        }
    }

    // ✅ Update provider profile
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProvider(@PathVariable Long id, @RequestBody Provider providerDetails) {
        try {
            Optional<Provider> providerOpt = providerService.getProviderById(id);
            if (providerOpt.isEmpty()) {
                return ResponseEntity.status(404).body(ApiResponse.error("Provider not found"));
            }

            Provider existing = providerOpt.get();

            if (providerDetails.getName() != null)
                existing.setName(providerDetails.getName());
            if (providerDetails.getEmail() != null)
                existing.setEmail(providerDetails.getEmail());
            if (providerDetails.getServiceType() != null)
                existing.setServiceType(providerDetails.getServiceType());
            if (providerDetails.getExperience() != null)
                existing.setExperience(providerDetails.getExperience());
            if (providerDetails.getPrice() != null)
                existing.setPrice(providerDetails.getPrice());
            if (providerDetails.getAddress() != null)
                existing.setAddress(providerDetails.getAddress());
            if (providerDetails.getDescription() != null)
                existing.setDescription(providerDetails.getDescription());
            if (providerDetails.getAvailability() != null)
                existing.setAvailability(providerDetails.getAvailability());

            // Bank Details
            if (providerDetails.getBankName() != null)
                existing.setBankName(providerDetails.getBankName());
            if (providerDetails.getAccountHolderName() != null)
                existing.setAccountHolderName(providerDetails.getAccountHolderName());
            if (providerDetails.getAccountNumber() != null)
                existing.setAccountNumber(providerDetails.getAccountNumber());
            if (providerDetails.getIfscCode() != null)
                existing.setIfscCode(providerDetails.getIfscCode());

            // Only update password if a new one is provided and not empty
            if (providerDetails.getPassword() != null && !providerDetails.getPassword().trim().isEmpty()) {
                existing.setPassword(providerDetails.getPassword());
            }

            // Mobile number logic (optional, keeping consistent with User)
            if (providerDetails.getMobileNumber() != null && !providerDetails.getMobileNumber().isEmpty()) {
                existing.setMobileNumber(providerDetails.getMobileNumber());
            }

            Provider saved = providerService.saveProvider(existing);
            return ResponseEntity.ok(ApiResponse.success("Provider profile updated successfully", saved));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Error updating provider profile: " + e.getMessage()));
        }
    }
}
