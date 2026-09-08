package com.example.servicebooking.service;

import com.example.servicebooking.dto.ProviderQuotationDto;
import com.example.servicebooking.dto.ServiceRequirementDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BiddingService {

    private final ServiceRequirementRepository requirementRepository;
    private final ProviderQuotationRepository quotationRepository;
    private final CustomerProfileRepository customerRepository;
    private final ProviderProfileRepository providerRepository;
    private final ServiceCategoryRepository categoryRepository;
    private final BookingRepository bookingRepository;
    private final ServiceOfferingRepository serviceRepository;
    private final NotificationService notificationService;

    @Transactional
    public ServiceRequirementDto createRequirement(Long customerId, ServiceRequirementDto dto) {
        CustomerProfile customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + customerId));

        ServiceCategory category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + dto.getCategoryId()));

        ServiceRequirement req = ServiceRequirement.builder()
                .customer(customer)
                .category(category)
                .title(dto.getTitle())
                .description(dto.getDescription())
                .preferredDate(dto.getPreferredDate())
                .preferredTimeSlot(dto.getPreferredTimeSlot())
                .maxBudget(dto.getMaxBudget())
                .serviceAddress(dto.getServiceAddress() != null ? dto.getServiceAddress() : customer.getAddress())
                .city(dto.getCity() != null ? dto.getCity() : customer.getCity() != null ? customer.getCity() : "Hyderabad")
                .status(RequirementStatus.OPEN)
                .build();

        req = requirementRepository.save(req);
        return mapToDto(req);
    }

    @Transactional(readOnly = true)
    public List<ServiceRequirementDto> getOpenRequirements(Long categoryId) {
        List<ServiceRequirement> list = categoryId != null
                ? requirementRepository.findByStatusAndCategoryIdOrderByCreatedAtDesc(RequirementStatus.OPEN, categoryId)
                : requirementRepository.findByStatusOrderByCreatedAtDesc(RequirementStatus.OPEN);

        return list.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ServiceRequirementDto> getCustomerRequirements(Long customerId) {
        return requirementRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProviderQuotationDto submitQuotation(Long providerId, ProviderQuotationDto dto) {
        ProviderProfile provider = providerRepository.findById(providerId)
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found: " + providerId));

        ServiceRequirement req = requirementRepository.findById(dto.getRequirementId())
                .orElseThrow(() -> new ResourceNotFoundException("Requirement not found: " + dto.getRequirementId()));

        if (req.getStatus() != RequirementStatus.OPEN && req.getStatus() != RequirementStatus.QUOTED) {
            throw new BadRequestException("Requirement is no longer accepting bids");
        }

        BigDecimal service = dto.getServiceCost();
        BigDecimal material = dto.getMaterialCost() != null ? dto.getMaterialCost() : BigDecimal.ZERO;
        BigDecimal travel = dto.getTravelCost() != null ? dto.getTravelCost() : BigDecimal.ZERO;
        BigDecimal tax = dto.getTaxAmount() != null ? dto.getTaxAmount() : BigDecimal.ZERO;
        BigDecimal discount = dto.getDiscountAmount() != null ? dto.getDiscountAmount() : BigDecimal.ZERO;

        BigDecimal total = service.add(material).add(travel).add(tax).subtract(discount);

        ProviderQuotation quote = ProviderQuotation.builder()
                .requirement(req)
                .provider(provider)
                .serviceCost(service)
                .materialCost(material)
                .travelCost(travel)
                .taxAmount(tax)
                .discountAmount(discount)
                .totalAmount(total)
                .validityUntil(dto.getValidityUntil() != null ? dto.getValidityUntil() : LocalDateTime.now().plusDays(3))
                .estimatedDurationHours(dto.getEstimatedDurationHours() != null ? dto.getEstimatedDurationHours() : 2)
                .notes(dto.getNotes())
                .status(QuotationStatus.SUBMITTED)
                .build();

        quote = quotationRepository.save(quote);

        req.setStatus(RequirementStatus.QUOTED);
        requirementRepository.save(req);

        // Notify customer of new quotation
        notificationService.createNotification(
                req.getCustomer().getUser(),
                "New Quotation Received",
                provider.getBusinessName() + " submitted a quotation of ₹" + total + " for your requirement: " + req.getTitle(),
                NotificationType.BOOKING,
                null
        );

        return mapQuoteToDto(quote);
    }

    @Transactional(readOnly = true)
    public List<ProviderQuotationDto> getQuotationsForRequirement(Long requirementId) {
        return quotationRepository.findByRequirementIdOrderByTotalAmountAsc(requirementId)
                .stream()
                .map(this::mapQuoteToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ServiceRequirementDto acceptQuotation(Long customerId, Long quotationId) {
        ProviderQuotation quote = quotationRepository.findById(quotationId)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found: " + quotationId));

        ServiceRequirement req = quote.getRequirement();
        if (!req.getCustomer().getId().equals(customerId)) {
            throw new BadRequestException("Unauthorized: requirement belongs to another customer");
        }

        if (req.getStatus() == RequirementStatus.ACCEPTED) {
            throw new BadRequestException("Quotation has already been accepted for this requirement");
        }

        // Accept winning quote
        quote.setStatus(QuotationStatus.ACCEPTED);
        quotationRepository.save(quote);

        req.setStatus(RequirementStatus.ACCEPTED);
        req.setSelectedQuotationId(quotationId);
        requirementRepository.save(req);

        // Expire competing quotations
        List<ProviderQuotation> otherQuotes = quotationRepository.findByRequirementIdAndStatus(req.getId(), QuotationStatus.SUBMITTED);
        for (ProviderQuotation oq : otherQuotes) {
            if (!oq.getId().equals(quotationId)) {
                oq.setStatus(QuotationStatus.EXPIRED);
                quotationRepository.save(oq);
            }
        }

        // Create official booking from accepted bid
        ServiceOffering service = serviceRepository.findByProviderId(quote.getProvider().getId())
                .stream().findFirst()
                .orElseGet(() -> serviceRepository.findAll().get(0));

        // Generate 4-digit OTPs
        String startOtp = String.valueOf((int) (1000 + Math.random() * 9000));
        String compOtp = String.valueOf((int) (1000 + Math.random() * 9000));

        String rawStart = req.getPreferredTimeSlot().contains("-") ? req.getPreferredTimeSlot().split("-")[0].trim() : "10:00";
        if (rawStart.length() == 4 && rawStart.charAt(1) == ':') rawStart = "0" + rawStart;
        if (!rawStart.contains(":")) rawStart = "10:00";

        String rawEnd = req.getPreferredTimeSlot().contains("-") ? req.getPreferredTimeSlot().split("-")[1].trim() : "12:00";
        if (rawEnd.length() == 4 && rawEnd.charAt(1) == ':') rawEnd = "0" + rawEnd;
        if (!rawEnd.contains(":")) rawEnd = "12:00";

        java.time.LocalTime parsedStart;
        java.time.LocalTime parsedEnd;
        try {
            parsedStart = java.time.LocalTime.parse(rawStart.substring(0, 5));
            parsedEnd = java.time.LocalTime.parse(rawEnd.substring(0, 5));
        } catch (Exception e) {
            parsedStart = java.time.LocalTime.of(10, 0);
            parsedEnd = java.time.LocalTime.of(12, 0);
        }

        Booking booking = Booking.builder()
                .customer(req.getCustomer())
                .provider(quote.getProvider())
                .service(service)
                .bookingDate(req.getPreferredDate())
                .startTime(parsedStart)
                .endTime(parsedEnd)
                .serviceAddress(req.getServiceAddress())
                .customerNotes("Created via Accepted Bid #" + quote.getId() + " — " + req.getTitle())
                .totalAmount(quote.getTotalAmount())
                .bookingStatus(BookingStatus.CONFIRMED)
                .paymentStatus(PaymentStatus.PENDING)
                .assignmentType("BID_ACCEPTED")
                .startOtp(startOtp)
                .completionOtp(compOtp)
                .startOtpVerified(false)
                .completionOtpVerified(false)
                .build();

        bookingRepository.save(booking);

        // Notify provider of bid victory
        notificationService.createNotification(
                quote.getProvider().getUser(),
                "Bid Accepted!",
                req.getCustomer().getUser().getName() + " accepted your quotation of ₹" + quote.getTotalAmount() + ". Booking #" + booking.getId() + " created.",
                NotificationType.BOOKING_ACCEPTED,
                booking.getId()
        );

        return mapToDto(req);
    }

    private ServiceRequirementDto mapToDto(ServiceRequirement r) {
        return ServiceRequirementDto.builder()
                .id(r.getId())
                .customerId(r.getCustomer().getId())
                .customerName(r.getCustomer().getUser().getName())
                .customerPhone(r.getCustomer().getUser().getPhone())
                .categoryId(r.getCategory().getId())
                .categoryName(r.getCategory().getName())
                .title(r.getTitle())
                .description(r.getDescription())
                .preferredDate(r.getPreferredDate())
                .preferredTimeSlot(r.getPreferredTimeSlot())
                .maxBudget(r.getMaxBudget())
                .serviceAddress(r.getServiceAddress())
                .city(r.getCity())
                .status(r.getStatus())
                .selectedQuotationId(r.getSelectedQuotationId())
                .quotationsCount(r.getQuotations() != null ? r.getQuotations().size() : 0)
                .createdAt(r.getCreatedAt())
                .build();
    }

    private ProviderQuotationDto mapQuoteToDto(ProviderQuotation q) {
        return ProviderQuotationDto.builder()
                .id(q.getId())
                .requirementId(q.getRequirement().getId())
                .providerId(q.getProvider().getId())
                .providerBusinessName(q.getProvider().getBusinessName())
                .providerRating(q.getProvider().getRating() != null ? q.getProvider().getRating() : 5.0)
                .serviceCost(q.getServiceCost())
                .materialCost(q.getMaterialCost())
                .travelCost(q.getTravelCost())
                .taxAmount(q.getTaxAmount())
                .discountAmount(q.getDiscountAmount())
                .totalAmount(q.getTotalAmount())
                .validityUntil(q.getValidityUntil())
                .estimatedDurationHours(q.getEstimatedDurationHours())
                .notes(q.getNotes())
                .status(q.getStatus())
                .createdAt(q.getCreatedAt())
                .build();
    }
}
