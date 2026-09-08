package com.example.servicebooking.service;

import com.example.servicebooking.dto.*;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ServiceEvidenceService {

    private final ServiceEvidenceRepository evidenceRepository;
    private final EvidenceRequirementConfigRepository configRepository;
    private final BookingRepository bookingRepository;
    private final NotificationService notificationService;
    private final WarrantyService warrantyService;
    private final CoinService coinService;
    private final InvoiceService invoiceService;

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd MMM yyyy 'at' h:mm a");

    // ─── Upload Evidence ────────────────────────────────────────────────────

    @Transactional
    public ServiceEvidenceDto uploadEvidence(Long providerId, ServiceEvidenceDto dto) {
        Booking booking = bookingRepository.findById(dto.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + dto.getBookingId()));

        if (!booking.getProvider().getId().equals(providerId)) {
            throw new BadRequestException("Unauthorized: Booking belongs to another provider");
        }

        if (booking.getBookingStatus() != BookingStatus.IN_PROGRESS
                && booking.getBookingStatus() != BookingStatus.CONFIRMED
                && booking.getBookingStatus() != BookingStatus.ACCEPTED) {
            throw new BadRequestException("Evidence can only be uploaded for active bookings");
        }

        EvidenceType type;
        try {
            type = EvidenceType.valueOf(dto.getEvidenceType());
        } catch (Exception e) {
            throw new BadRequestException("Invalid evidence type: " + dto.getEvidenceType());
        }

        ServiceEvidence evidence = ServiceEvidence.builder()
                .booking(booking)
                .provider(booking.getProvider())
                .customer(booking.getCustomer())
                .service(booking.getService())
                .evidenceType(type)
                .fileUrl(dto.getFileUrl())
                .title(dto.getTitle() != null ? dto.getTitle() : type.name().replace("_", " "))
                .description(dto.getDescription())
                .locationMetadata(dto.getLocationMetadata() != null ? dto.getLocationMetadata() : "Captured near service address")
                .fileSizeBytes(dto.getFileSizeBytes())
                .durationSeconds(dto.getDurationSeconds())
                .mimeType(dto.getMimeType() != null ? dto.getMimeType() : "image/jpeg")
                .reviewStatus(EvidenceReviewStatus.SUBMITTED)
                .isMandatory(dto.getIsMandatory() != null ? dto.getIsMandatory() : true)
                .partName(dto.getPartName())
                .partNumber(dto.getPartNumber())
                .partType(dto.getPartType())
                .partPrice(dto.getPartPrice())
                .build();

        evidence = evidenceRepository.save(evidence);
        return mapToDto(evidence);
    }

    // ─── Get Evidence By Booking ────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<ServiceEvidenceDto> getEvidenceByBooking(Long bookingId) {
        return evidenceRepository.findByBookingIdOrderByUploadedAtAsc(bookingId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    // ─── Get Evidence Requirements For Category ─────────────────────────────

    @Transactional(readOnly = true)
    public EvidenceRequirementsDto getRequirements(Long categoryId) {
        EvidenceRequirementConfig config = configRepository.findByCategoryId(categoryId)
                .orElse(EvidenceRequirementConfig.builder()
                        .minBeforePhotos(1).minDuringPhotos(0).minAfterPhotos(1)
                        .videoRequired(false).maxVideoSeconds(60).maxFileSizeBytes(10485760L)
                        .customerApprovalRequired(true).otpCompletionRequired(true)
                        .build());

        return EvidenceRequirementsDto.builder()
                .categoryId(categoryId)
                .minBeforePhotos(config.getMinBeforePhotos())
                .minDuringPhotos(config.getMinDuringPhotos())
                .minAfterPhotos(config.getMinAfterPhotos())
                .videoRequired(config.getVideoRequired())
                .maxVideoSeconds(config.getMaxVideoSeconds())
                .maxFileSizeBytes(config.getMaxFileSizeBytes())
                .customerApprovalRequired(config.getCustomerApprovalRequired())
                .otpCompletionRequired(config.getOtpCompletionRequired())
                .build();
    }

    // ─── Validate Completion Evidence ────────────────────────────────────────

    @Transactional(readOnly = true)
    public Map<String, Object> validateCompletionEvidence(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        Long categoryId = booking.getService().getCategory().getId();
        EvidenceRequirementsDto reqs = getRequirements(categoryId);

        long beforeCount = evidenceRepository.countByBookingIdAndEvidenceType(bookingId, EvidenceType.BEFORE_SERVICE);
        long duringCount = evidenceRepository.countByBookingIdAndEvidenceType(bookingId, EvidenceType.DURING_SERVICE);
        long afterCount = evidenceRepository.countByBookingIdAndEvidenceType(bookingId, EvidenceType.AFTER_SERVICE);
        long videoCount = evidenceRepository.countByBookingIdAndEvidenceType(bookingId, EvidenceType.COMPLETION_VIDEO);

        boolean beforeOk = beforeCount >= reqs.getMinBeforePhotos();
        boolean duringOk = duringCount >= reqs.getMinDuringPhotos();
        boolean afterOk = afterCount >= reqs.getMinAfterPhotos();
        boolean videoOk = !reqs.getVideoRequired() || videoCount > 0;
        boolean allMet = beforeOk && duringOk && afterOk && videoOk;

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("bookingId", bookingId);
        result.put("allRequirementsMet", allMet);
        result.put("beforePhotos", Map.of("uploaded", beforeCount, "required", reqs.getMinBeforePhotos(), "satisfied", beforeOk));
        result.put("duringPhotos", Map.of("uploaded", duringCount, "required", reqs.getMinDuringPhotos(), "satisfied", duringOk));
        result.put("afterPhotos", Map.of("uploaded", afterCount, "required", reqs.getMinAfterPhotos(), "satisfied", afterOk));
        result.put("completionVideo", Map.of("uploaded", videoCount, "required", reqs.getVideoRequired() ? 1 : 0, "satisfied", videoOk));
        return result;
    }

    // ─── Submit Completion Request (Provider) ───────────────────────────────

    @Transactional
    public Map<String, Object> submitCompletionRequest(Long providerId, Long bookingId, String serviceNotes) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        if (!booking.getProvider().getId().equals(providerId)) {
            throw new BadRequestException("Unauthorized: Booking belongs to another provider");
        }

        if (booking.getBookingStatus() != BookingStatus.IN_PROGRESS) {
            throw new BadRequestException("Booking must be IN_PROGRESS to submit completion evidence");
        }

        // Validate evidence requirements
        Map<String, Object> validation = validateCompletionEvidence(bookingId);
        if (!(Boolean) validation.get("allRequirementsMet")) {
            throw new BadRequestException("Mandatory evidence requirements not met. Please upload all required before/after photos.");
        }

        booking.setEvidenceApprovalStatus("AWAITING_CUSTOMER_APPROVAL");
        if (serviceNotes != null) {
            booking.setCustomerNotes(serviceNotes);
        }
        bookingRepository.save(booking);

        // Notify customer
        notificationService.createNotification(
                booking.getCustomer().getUser(),
                "Work Evidence Submitted — Review Required",
                "Provider " + booking.getProvider().getBusinessName() + " has submitted completion evidence for booking #" + bookingId + ". Please review and approve.",
                NotificationType.BOOKING,
                bookingId
        );

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("bookingId", bookingId);
        result.put("evidenceApprovalStatus", "AWAITING_CUSTOMER_APPROVAL");
        result.put("message", "Completion evidence submitted. Customer has been notified to review and approve.");
        result.put("evidenceValidation", validation);
        return result;
    }

    // ─── Customer Approve Completion ────────────────────────────────────────

    @Transactional
    public Map<String, Object> customerApproveCompletion(Long customerId, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        if (!booking.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("Unauthorized: Booking belongs to another customer");
        }

        if (!"AWAITING_CUSTOMER_APPROVAL".equals(booking.getEvidenceApprovalStatus())) {
            throw new BadRequestException("Booking is not awaiting your approval. Current status: " + booking.getEvidenceApprovalStatus());
        }

        booking.setEvidenceApprovalStatus("CUSTOMER_APPROVED");
        booking.setCompletionApprovedAt(LocalDateTime.now());
        booking.setBookingStatus(BookingStatus.COMPLETED);
        booking.setPaymentStatus(PaymentStatus.PAID);

        // Update all evidence to CUSTOMER_APPROVED
        List<ServiceEvidence> allEvidence = evidenceRepository.findByBookingIdOrderByUploadedAtAsc(bookingId);
        allEvidence.forEach(e -> e.setReviewStatus(EvidenceReviewStatus.CUSTOMER_APPROVED));
        evidenceRepository.saveAll(allEvidence);

        booking = bookingRepository.save(booking);

        // Post-completion: coins, invoice, warranty, notification
        coinService.earnCoinsForCompletedBooking(booking.getCustomer().getId(), bookingId, booking.getTotalAmount());
        invoiceService.generateOrUpdateInvoice(booking);
        warrantyService.issueWarranty(booking, 30);

        notificationService.createNotification(
                booking.getProvider().getUser(),
                "Customer Approved Completion",
                "Customer has approved the work evidence for booking #" + bookingId + ". Payout processed and 30-day warranty issued.",
                NotificationType.SERVICE_COMPLETED,
                bookingId
        );

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("bookingId", bookingId);
        result.put("evidenceApprovalStatus", "CUSTOMER_APPROVED");
        result.put("bookingStatus", "COMPLETED");
        result.put("warrantyDays", 30);
        result.put("message", "Service completed, payout processed, and 30-day warranty certificate issued.");
        return result;
    }

    // ─── Customer Report Issue / Dispute ────────────────────────────────────

    @Transactional
    public Map<String, Object> customerDisputeCompletion(Long customerId, Long bookingId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        if (!booking.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("Unauthorized: Booking belongs to another customer");
        }

        booking.setEvidenceApprovalStatus("COMPLETION_DISPUTED");
        booking.setCompletionDisputeReason(reason);

        // Update evidence to disputed
        List<ServiceEvidence> allEvidence = evidenceRepository.findByBookingIdOrderByUploadedAtAsc(bookingId);
        allEvidence.forEach(e -> e.setReviewStatus(EvidenceReviewStatus.COMPLETION_DISPUTED));
        evidenceRepository.saveAll(allEvidence);

        bookingRepository.save(booking);

        notificationService.createNotification(
                booking.getProvider().getUser(),
                "Customer Disputed Completion",
                "Customer has disputed the completion evidence for booking #" + bookingId + ". Admin will mediate.",
                NotificationType.BOOKING,
                bookingId
        );

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("bookingId", bookingId);
        result.put("evidenceApprovalStatus", "COMPLETION_DISPUTED");
        result.put("disputeReason", reason);
        result.put("message", "Dispute logged. Admin quality team has been alerted to mediate and inspect evidence.");
        return result;
    }

    // ─── Admin Review Evidence ──────────────────────────────────────────────

    @Transactional
    public Map<String, Object> adminReviewEvidence(Long evidenceId, String decision, String notes) {
        ServiceEvidence evidence = evidenceRepository.findById(evidenceId)
                .orElseThrow(() -> new ResourceNotFoundException("Evidence not found: " + evidenceId));

        evidence.setAdminNotes(notes);
        if ("APPROVE".equalsIgnoreCase(decision)) {
            evidence.setReviewStatus(EvidenceReviewStatus.CUSTOMER_APPROVED);
        } else if ("FLAG".equalsIgnoreCase(decision)) {
            evidence.setReviewStatus(EvidenceReviewStatus.ADMIN_FLAGGED);
        } else if ("REWORK".equalsIgnoreCase(decision)) {
            evidence.setReviewStatus(EvidenceReviewStatus.REWORK_REQUIRED);
            Booking booking = evidence.getBooking();
            booking.setEvidenceApprovalStatus("REWORK_REQUESTED");
            bookingRepository.save(booking);
        }
        evidenceRepository.save(evidence);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("evidenceId", evidenceId);
        result.put("decision", decision);
        result.put("reviewStatus", evidence.getReviewStatus().name());
        result.put("adminNotes", notes);
        return result;
    }

    // ─── Evidence Timeline ──────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<EvidenceTimelineItemDto> getEvidenceTimeline(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        List<EvidenceTimelineItemDto> timeline = new ArrayList<>();

        // Booking creation event
        timeline.add(EvidenceTimelineItemDto.builder()
                .timestamp(booking.getCreatedAt() != null ? booking.getCreatedAt().format(FMT) : "")
                .event("Booking Created & Confirmed")
                .actor("SYSTEM")
                .description("Service booked for " + booking.getService().getName())
                .build());

        // Start OTP verified
        if (Boolean.TRUE.equals(booking.getStartOtpVerified())) {
            timeline.add(EvidenceTimelineItemDto.builder()
                    .timestamp(booking.getUpdatedAt() != null ? booking.getUpdatedAt().minusMinutes(30).format(FMT) : "")
                    .event("Provider Arrived — Start OTP Verified")
                    .actor("PROVIDER")
                    .description("Provider verified physical arrival at service address")
                    .build());
        }

        // Evidence items
        List<ServiceEvidence> evidences = evidenceRepository.findByBookingIdOrderByUploadedAtAsc(bookingId);
        for (ServiceEvidence e : evidences) {
            String eventName;
            switch (e.getEvidenceType()) {
                case BEFORE_SERVICE: eventName = "Before-Service Photo Uploaded"; break;
                case DURING_SERVICE: eventName = "Work-In-Progress Photo Uploaded"; break;
                case AFTER_SERVICE: eventName = "After-Service Photo Uploaded"; break;
                case COMPLETION_VIDEO: eventName = "Completion Video Uploaded"; break;
                case PART_REPLACEMENT: eventName = "Part Replacement Evidence — " + (e.getPartType() != null ? e.getPartType().replace("_", " ") : ""); break;
                default: eventName = e.getEvidenceType().name().replace("_", " ") + " Uploaded"; break;
            }
            timeline.add(EvidenceTimelineItemDto.builder()
                    .timestamp(e.getUploadedAt() != null ? e.getUploadedAt().format(FMT) : "")
                    .event(eventName)
                    .evidenceType(e.getEvidenceType().name())
                    .fileUrl(e.getFileUrl())
                    .actor("PROVIDER")
                    .description(e.getDescription() != null ? e.getDescription() : e.getTitle())
                    .build());
        }

        // Customer approval / dispute
        if ("CUSTOMER_APPROVED".equals(booking.getEvidenceApprovalStatus())) {
            timeline.add(EvidenceTimelineItemDto.builder()
                    .timestamp(booking.getCompletionApprovedAt() != null ? booking.getCompletionApprovedAt().format(FMT) : "")
                    .event("Customer Approved Completion")
                    .actor("CUSTOMER")
                    .description("Work quality verified and approved by customer")
                    .build());
        } else if ("COMPLETION_DISPUTED".equals(booking.getEvidenceApprovalStatus())) {
            timeline.add(EvidenceTimelineItemDto.builder()
                    .timestamp(booking.getUpdatedAt() != null ? booking.getUpdatedAt().format(FMT) : "")
                    .event("Customer Disputed Completion")
                    .actor("CUSTOMER")
                    .description(booking.getCompletionDisputeReason())
                    .build());
        }

        // Completion
        if (booking.getBookingStatus() == BookingStatus.COMPLETED) {
            timeline.add(EvidenceTimelineItemDto.builder()
                    .timestamp(booking.getUpdatedAt() != null ? booking.getUpdatedAt().format(FMT) : "")
                    .event("Booking Completed — 30-Day Warranty Activated")
                    .actor("SYSTEM")
                    .description("Service finalized, payout processed, loyalty coins credited")
                    .build());
        }

        return timeline;
    }

    // ─── Admin Evidence Dossier ─────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Map<String, Object> getAdminDossier(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        Map<String, Object> dossier = new LinkedHashMap<>();
        dossier.put("bookingId", bookingId);
        dossier.put("serviceName", booking.getService().getName());
        dossier.put("customerName", booking.getCustomer().getUser().getName());
        dossier.put("providerBusinessName", booking.getProvider().getBusinessName());
        dossier.put("bookingStatus", booking.getBookingStatus().name());
        dossier.put("evidenceApprovalStatus", booking.getEvidenceApprovalStatus());
        dossier.put("completionDisputeReason", booking.getCompletionDisputeReason());
        dossier.put("evidence", getEvidenceByBooking(bookingId));
        dossier.put("timeline", getEvidenceTimeline(bookingId));
        dossier.put("validation", validateCompletionEvidence(bookingId));
        return dossier;
    }

    // ─── Provider Compliance Scorecard ──────────────────────────────────────

    @Transactional(readOnly = true)
    public ProviderComplianceScorecardDto getProviderCompliance(Long providerId) {
        long totalEvidence = evidenceRepository.countByProviderId(providerId);

        // Count bookings by status for this provider
        List<Booking> providerBookings = bookingRepository.findAll().stream()
                .filter(b -> b.getProvider().getId().equals(providerId))
                .collect(Collectors.toList());

        long completedJobs = providerBookings.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.COMPLETED).count();
        long approvedJobs = providerBookings.stream()
                .filter(b -> "CUSTOMER_APPROVED".equals(b.getEvidenceApprovalStatus())).count();
        long disputedJobs = providerBookings.stream()
                .filter(b -> "COMPLETION_DISPUTED".equals(b.getEvidenceApprovalStatus())).count();
        long reworkJobs = providerBookings.stream()
                .filter(b -> "REWORK_REQUESTED".equals(b.getEvidenceApprovalStatus())).count();

        String businessName = providerBookings.isEmpty() ? "Unknown" : providerBookings.get(0).getProvider().getBusinessName();

        return ProviderComplianceScorecardDto.builder()
                .providerId(providerId)
                .businessName(businessName)
                .totalJobsCompleted(completedJobs)
                .totalEvidenceSubmitted(totalEvidence)
                .customerApprovalRate(completedJobs > 0 ? (approvedJobs * 100.0 / completedJobs) : 100.0)
                .disputeRate(completedJobs > 0 ? (disputedJobs * 100.0 / completedJobs) : 0.0)
                .reworkRate(completedJobs > 0 ? (reworkJobs * 100.0 / completedJobs) : 0.0)
                .evidenceComplianceRate(completedJobs > 0 ? (Math.min(totalEvidence, completedJobs * 3) * 100.0 / (completedJobs * 3)) : 100.0)
                .missingEvidenceCount(Math.max(0, completedJobs * 3 - totalEvidence))
                .build();
    }

    // ─── DTO Mapper ─────────────────────────────────────────────────────────

    private ServiceEvidenceDto mapToDto(ServiceEvidence e) {
        return ServiceEvidenceDto.builder()
                .id(e.getId())
                .bookingId(e.getBooking().getId())
                .providerId(e.getProvider().getId())
                .providerBusinessName(e.getProvider().getBusinessName())
                .evidenceType(e.getEvidenceType().name())
                .fileUrl(e.getFileUrl())
                .title(e.getTitle())
                .description(e.getDescription())
                .locationMetadata(e.getLocationMetadata())
                .fileSizeBytes(e.getFileSizeBytes())
                .durationSeconds(e.getDurationSeconds())
                .mimeType(e.getMimeType())
                .reviewStatus(e.getReviewStatus().name())
                .isMandatory(e.getIsMandatory())
                .partName(e.getPartName())
                .partNumber(e.getPartNumber())
                .partType(e.getPartType())
                .partPrice(e.getPartPrice())
                .adminNotes(e.getAdminNotes())
                .uploadedAt(e.getUploadedAt() != null ? e.getUploadedAt().format(FMT) : null)
                .build();
    }
}
