package com.example.servicebooking.controller;

import com.example.servicebooking.dto.*;
import com.example.servicebooking.service.ServiceEvidenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/evidence")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ServiceEvidenceController {

    private final ServiceEvidenceService evidenceService;

    // ─── Provider: Upload Evidence ──────────────────────────────────────────

    @PostMapping("/upload/{providerId}")
    public ResponseEntity<ServiceEvidenceDto> uploadEvidence(
            @PathVariable Long providerId,
            @RequestBody ServiceEvidenceDto dto) {
        return ResponseEntity.ok(evidenceService.uploadEvidence(providerId, dto));
    }

    // ─── Get Evidence for Booking ───────────────────────────────────────────

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<List<ServiceEvidenceDto>> getEvidenceByBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(evidenceService.getEvidenceByBooking(bookingId));
    }

    // ─── Get Evidence Requirements for Category ─────────────────────────────

    @GetMapping("/requirements/{categoryId}")
    public ResponseEntity<EvidenceRequirementsDto> getRequirements(@PathVariable Long categoryId) {
        return ResponseEntity.ok(evidenceService.getRequirements(categoryId));
    }

    // ─── Validate Evidence Compliance ───────────────────────────────────────

    @GetMapping("/validate/{bookingId}")
    public ResponseEntity<Map<String, Object>> validateEvidence(@PathVariable Long bookingId) {
        return ResponseEntity.ok(evidenceService.validateCompletionEvidence(bookingId));
    }

    // ─── Provider: Submit Completion Request ────────────────────────────────

    @PostMapping("/submit-completion/{providerId}/{bookingId}")
    public ResponseEntity<Map<String, Object>> submitCompletion(
            @PathVariable Long providerId,
            @PathVariable Long bookingId,
            @RequestBody(required = false) Map<String, String> body) {
        String serviceNotes = body != null ? body.get("serviceNotes") : null;
        return ResponseEntity.ok(evidenceService.submitCompletionRequest(providerId, bookingId, serviceNotes));
    }

    // ─── Customer: Approve Completion ───────────────────────────────────────

    @PostMapping("/customer-approve/{customerId}/{bookingId}")
    public ResponseEntity<Map<String, Object>> customerApprove(
            @PathVariable Long customerId,
            @PathVariable Long bookingId) {
        return ResponseEntity.ok(evidenceService.customerApproveCompletion(customerId, bookingId));
    }

    // ─── Customer: Dispute Completion ───────────────────────────────────────

    @PostMapping("/customer-dispute/{customerId}/{bookingId}")
    public ResponseEntity<Map<String, Object>> customerDispute(
            @PathVariable Long customerId,
            @PathVariable Long bookingId,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(evidenceService.customerDisputeCompletion(customerId, bookingId, body.get("reason")));
    }

    // ─── Admin: Review Evidence ─────────────────────────────────────────────

    @PostMapping("/admin-review/{evidenceId}")
    public ResponseEntity<Map<String, Object>> adminReviewEvidence(
            @PathVariable Long evidenceId,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(evidenceService.adminReviewEvidence(
                evidenceId, body.get("decision"), body.get("notes")));
    }

    // ─── Evidence Timeline ──────────────────────────────────────────────────

    @GetMapping("/timeline/{bookingId}")
    public ResponseEntity<List<EvidenceTimelineItemDto>> getTimeline(@PathVariable Long bookingId) {
        return ResponseEntity.ok(evidenceService.getEvidenceTimeline(bookingId));
    }

    // ─── Admin: Full Dossier ────────────────────────────────────────────────

    @GetMapping("/admin-dossier/{bookingId}")
    public ResponseEntity<Map<String, Object>> getAdminDossier(@PathVariable Long bookingId) {
        return ResponseEntity.ok(evidenceService.getAdminDossier(bookingId));
    }

    // ─── Provider Compliance Scorecard ──────────────────────────────────────

    @GetMapping("/compliance/{providerId}")
    public ResponseEntity<ProviderComplianceScorecardDto> getProviderCompliance(@PathVariable Long providerId) {
        return ResponseEntity.ok(evidenceService.getProviderCompliance(providerId));
    }
}
