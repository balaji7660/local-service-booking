package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.dto.PlatformConfigDto;
import com.example.servicebooking.service.AuditLogService;
import com.example.servicebooking.service.PlatformConfigService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/config")
@RequiredArgsConstructor
public class PlatformConfigController {

    private final PlatformConfigService configService;
    private final AuditLogService auditLogService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<PlatformConfigDto>>> getAllConfigs() {
        return ResponseEntity.ok(ApiResponse.success(configService.getAllConfigs()));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlatformConfigDto>> updateConfig(@RequestBody UpdateConfigRequest request) {
        PlatformConfigDto updated = configService.setConfig(
                request.getKey(),
                request.getValue(),
                request.getDescription()
        );
        auditLogService.recordAction(
                1L,
                "ADMIN",
                "CONFIG_UPDATED",
                "PlatformConfiguration",
                updated.getId(),
                "Updated " + request.getKey() + " to " + request.getValue()
        );
        return ResponseEntity.ok(ApiResponse.success("Platform configuration updated", updated));
    }

    @Data
    public static class UpdateConfigRequest {
        private String key;
        private String value;
        private String description;
    }
}
