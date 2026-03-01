package com.localservice.controller;

import com.localservice.dto.ApiResponse;
import com.localservice.model.ServiceProvider;
import com.localservice.service.ServiceProviderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/services")
@CrossOrigin(origins = "*")
public class ServiceController {

    @Autowired
    private ServiceProviderService providerService;

    // ✅ List unique service types
    @GetMapping
    public ResponseEntity<?> getAllServiceTypes() {
        try {
            List<String> types = providerService.getAllServiceTypes();
            return ResponseEntity.ok(ApiResponse.success("Service types retrieved", types));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error loading service types: " + e.getMessage()));
        }
    }

    // ✅ Get providers by service type
    @GetMapping("/{serviceType}")
    public ResponseEntity<?> getProvidersByServiceType(@PathVariable String serviceType) {
        try {
            List<ServiceProvider> providers = providerService.searchProviders(serviceType);
            return ResponseEntity.ok(ApiResponse.success("Providers for " + serviceType, providers));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error loading providers: " + e.getMessage()));
        }
    }

    // ✅ Search providers by keyword
    @GetMapping("/search")
    public ResponseEntity<?> searchProviders(@RequestParam("keyword") String keyword) {
        try {
            List<ServiceProvider> results = providerService.searchProviders(keyword);
            return ResponseEntity.ok(ApiResponse.success("Search results", results));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error searching providers: " + e.getMessage()));
        }
    }
}
