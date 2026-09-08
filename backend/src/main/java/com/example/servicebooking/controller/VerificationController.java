package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.entity.ProviderProfile;
import com.example.servicebooking.entity.ProviderVerificationDocument;
import com.example.servicebooking.entity.VerificationStatus;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.repository.ProviderVerificationDocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/verification")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'VERIFICATION_AGENT')")
public class VerificationController {

    private final ProviderProfileRepository providerRepository;
    private final ProviderVerificationDocumentRepository documentRepository;

    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getApplications() {
        List<ProviderProfile> providers = providerRepository.findAll();
        List<Map<String, Object>> apps = new ArrayList<>();

        for (ProviderProfile p : providers) {
            List<ProviderVerificationDocument> docs = documentRepository.findByProviderId(p.getId());

            Map<String, Object> app = new HashMap<>();
            app.put("id", "APP-" + (500 + p.getId()));
            app.put("providerId", p.getId());
            app.put("providerName", p.getUser() != null ? p.getUser().getName() : p.getBusinessName());
            app.put("businessName", p.getBusinessName());
            app.put("category", p.getServices() != null && !p.getServices().isEmpty()
                    ? p.getServices().get(0).getCategory().getName() : "Home Services");
            app.put("city", p.getCity() != null ? p.getCity() : "Hyderabad");
            app.put("experience", (p.getExperienceYears() != null ? p.getExperienceYears() : 5) + " Years");
            app.put("phone", p.getPhone());
            app.put("email", p.getUser() != null ? p.getUser().getEmail() : "partner@localpro.com");
            app.put("appliedAgo", "Recent");

            String stage = "DOCUMENT_REVIEW";
            if (p.getVerificationStatus() == VerificationStatus.VERIFIED) {
                stage = "APPROVED";
            } else if (p.getVerificationStatus() == VerificationStatus.REJECTED) {
                stage = "RESUBMISSION_REQUIRED";
            }
            app.put("stage", stage);
            app.put("priority", p.getId() % 2 == 0 ? "HIGH" : "NORMAL");

            List<Map<String, Object>> docMaps = docs.stream().map(d -> {
                Map<String, Object> dm = new HashMap<>();
                dm.put("id", "DOC-" + d.getId());
                dm.put("type", d.getDocumentType());
                dm.put("number", d.getDocumentNumber());
                dm.put("status", d.getStatus());
                dm.put("expiry", d.getExpiry() != null ? d.getExpiry() : "Lifetime");
                dm.put("previewUrl", d.getPreviewUrl());
                dm.put("reviewerNotes", d.getReviewerNotes());
                return dm;
            }).collect(Collectors.toList());

            app.put("documents", docMaps);

            List<Map<String, String>> history = new ArrayList<>();
            history.add(Map.of(
                    "date", "Submission Record",
                    "action", "Provider submitted profile & KYC documentation",
                    "agent", "System Auto-Ingest"
            ));
            if (p.getVerificationStatus() == VerificationStatus.VERIFIED) {
                history.add(Map.of(
                        "date", "Audit Completed",
                        "action", "All credentials verified. Certified Trust Badge issued",
                        "agent", "Verification Specialist"
                ));
            }
            app.put("verificationHistory", history);

            apps.add(app);
        }

        return ResponseEntity.ok(ApiResponse.success(apps));
    }

    @PostMapping("/documents/{docId}/approve")
    public ResponseEntity<ApiResponse<Void>> approveDocument(@PathVariable Long docId) {
        ProviderVerificationDocument doc = documentRepository.findById(docId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found: " + docId));
        doc.setStatus("VERIFIED");
        doc.setReviewerNotes("Approved by Verification Specialist");
        documentRepository.save(doc);
        return ResponseEntity.ok(ApiResponse.success("Document approved", null));
    }

    @PostMapping("/documents/{docId}/reject")
    public ResponseEntity<ApiResponse<Void>> rejectDocument(
            @PathVariable Long docId,
            @RequestParam(defaultValue = "Unclear / Incomplete document scan") String reason) {
        ProviderVerificationDocument doc = documentRepository.findById(docId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found: " + docId));
        doc.setStatus("REJECTED");
        doc.setReviewerNotes(reason);
        documentRepository.save(doc);
        return ResponseEntity.ok(ApiResponse.success("Document rejected with reason", null));
    }

    @PostMapping("/providers/{providerId}/decision")
    public ResponseEntity<ApiResponse<Void>> makeDecision(
            @PathVariable Long providerId,
            @RequestParam String decision) {
        ProviderProfile p = providerRepository.findById(providerId)
                .orElseThrow(() -> new IllegalArgumentException("Provider not found: " + providerId));

        if ("APPROVED".equalsIgnoreCase(decision)) {
            p.setVerificationStatus(VerificationStatus.VERIFIED);
        } else if ("REJECTED".equalsIgnoreCase(decision) || "RESUBMISSION_REQUIRED".equalsIgnoreCase(decision)) {
            p.setVerificationStatus(VerificationStatus.REJECTED);
        }
        providerRepository.save(p);
        return ResponseEntity.ok(ApiResponse.success("Provider status set to " + decision, null));
    }
}
