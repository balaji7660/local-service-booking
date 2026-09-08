package com.example.servicebooking.service;

import com.example.servicebooking.dto.AiChatDto;
import com.example.servicebooking.dto.AiDiagnoseResponse;
import com.example.servicebooking.entity.ServiceCategory;
import com.example.servicebooking.entity.ServiceOffering;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.repository.ServiceCategoryRepository;
import com.example.servicebooking.repository.ServiceOfferingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AiAssistantService {

    private final ServiceCategoryRepository categoryRepository;
    private final ServiceOfferingRepository serviceRepository;
    private final ProviderProfileRepository providerRepository;

    public AiDiagnoseResponse diagnoseSymptoms(String symptoms) {
        String lower = symptoms != null ? symptoms.toLowerCase() : "";

        Long categoryId = 1L;
        String urgency = "MEDIUM";
        String summary = "Standard inspection & repair recommended.";
        BigDecimal minCost = new BigDecimal("299.00");
        BigDecimal maxCost = new BigDecimal("699.00");

        if (lower.contains("ac") || lower.contains("cooling") || lower.contains("compressor") || lower.contains("gas") || lower.contains("air condition")) {
            categoryId = 3L; // AC Service
            if (lower.contains("leak") || lower.contains("noise") || lower.contains("hot air") || lower.contains("smell")) {
                urgency = "HIGH";
                summary = "Likely refrigerant pressure loss, clogged blower fan, or condenser coil obstruction.";
                minCost = new BigDecimal("499.00");
                maxCost = new BigDecimal("1199.00");
            } else {
                summary = "Routine deep jet foam cleaning and filter servicing recommended.";
                minCost = new BigDecimal("499.00");
                maxCost = new BigDecimal("799.00");
            }
        } else if (lower.contains("leak") || lower.contains("pipe") || lower.contains("tap") || lower.contains("drain") || lower.contains("sink") || lower.contains("water")) {
            categoryId = 1L; // Plumbing
            urgency = lower.contains("burst") || lower.contains("flood") ? "HIGH" : "MEDIUM";
            summary = "Pressure valve failure, washer wear, or drainage blockage detected.";
            minCost = new BigDecimal("249.00");
            maxCost = new BigDecimal("599.00");
        } else if (lower.contains("spark") || lower.contains("wire") || lower.contains("switch") || lower.contains("mcb") || lower.contains("electric") || lower.contains("light")) {
            categoryId = 2L; // Electrical
            urgency = "HIGH";
            summary = "Short circuit hazard or breaker overload. Immediate certified electrician inspection advised.";
            minCost = new BigDecimal("199.00");
            maxCost = new BigDecimal("549.00");
        } else if (lower.contains("clean") || lower.contains("sanitize") || lower.contains("dust") || lower.contains("sofa") || lower.contains("kitchen")) {
            categoryId = 4L; // Cleaning
            urgency = "LOW";
            summary = "Comprehensive deep steam cleaning and allergen disinfection recommended.";
            minCost = new BigDecimal("799.00");
            maxCost = new BigDecimal("1799.00");
        }

        // Find matching category & top service
        ServiceCategory category = categoryRepository.findById(categoryId)
                .orElseGet(() -> categoryRepository.findAll().get(0));

        List<ServiceOffering> offerings = serviceRepository.findByCategoryId(category.getId());
        ServiceOffering suggestedService = offerings.isEmpty() ? null : offerings.get(0);

        // Fetch top rated providers
        List<AiDiagnoseResponse.ProviderSummaryDto> providers = providerRepository.findAll().stream()
                .filter(p -> p.getRating() != null && p.getRating() >= 4.0)
                .limit(3)
                .map(p -> AiDiagnoseResponse.ProviderSummaryDto.builder()
                        .providerId(p.getId())
                        .businessName(p.getBusinessName())
                        .rating(p.getRating())
                        .experienceYears(p.getExperienceYears() != null ? p.getExperienceYears() : 5)
                        .distanceKm(2.4)
                        .build())
                .collect(Collectors.toList());

        return AiDiagnoseResponse.builder()
                .symptomsAnalyzed(symptoms)
                .suggestedCategoryId(category.getId())
                .suggestedCategoryName(category.getName())
                .suggestedServiceId(suggestedService != null ? suggestedService.getId() : 1L)
                .suggestedServiceName(suggestedService != null ? suggestedService.getName() : "Professional Service Diagnostic")
                .estimatedCostMin(minCost)
                .estimatedCostMax(maxCost)
                .estimatedDurationMinutes(60)
                .urgencyLevel(urgency)
                .aiRecommendationSummary(summary)
                .recommendedProviders(providers)
                .build();
    }

    public AiChatDto.Response processChat(String message, Long bookingId) {
        String lower = message != null ? message.toLowerCase() : "";
        String reply;
        String intent = "GENERAL";
        List<String> actions = new ArrayList<>();

        if (lower.contains("otp") || lower.contains("start pin") || lower.contains("pin")) {
            intent = "OTP_HELP";
            reply = "Your 4-digit Service Start OTP is shown directly on your active booking card under My Bookings. Please only share this with your provider once they physically arrive at your premises.";
            actions = Arrays.asList("View My Bookings", "Call Support");
        } else if (lower.contains("warranty") || lower.contains("guarantee") || lower.contains("repeat")) {
            intent = "WARRANTY_CLAIM";
            reply = "All completed services include a 30-day LocalPro Warranty Shield. If an issue reoccurs within 30 days, you can raise a free re-visit claim directly with zero extra charges.";
            actions = Arrays.asList("Warranty Hub", "My Bookings");
        } else if (lower.contains("refund") || lower.contains("cancel") || lower.contains("money")) {
            intent = "REFUND_HELP";
            reply = "You can cancel bookings or request partial/full refunds directly from My Bookings -> 'Dispute / Refund'. Approved refunds are credited instantly into your LocalPro Wallet.";
            actions = Arrays.asList("Request Refund", "Check Wallet Balance");
        } else if (lower.contains("coin") || lower.contains("reward") || lower.contains("loyalty")) {
            intent = "LOYALTY_INQUIRY";
            reply = "You earn 5 App Loyalty Coins per ₹100 spent on every completed service! You can redeem up to 20% off your next booking base price using your coins.";
            actions = Arrays.asList("View App Coins", "Book a Service");
        } else if (lower.contains("ac") || lower.contains("leak") || lower.contains("electric") || lower.contains("repair")) {
            intent = "TECHNICAL_DIAGNOSIS";
            reply = "I can analyze your issue! Please describe the exact symptoms (e.g. 'AC making strange vibrating noise') and I'll recommend the right certified specialist with upfront pricing.";
            actions = Arrays.asList("Run AI Symptom Diagnostic", "Browse Categories");
        } else {
            reply = "Hello! I am your 24/7 LocalPro AI Assistant. I can help diagnose home appliance problems, explain OTP security, manage warranty claims, or check your wallet & coin balances. How may I assist you today?";
            actions = Arrays.asList("Diagnose AC Problem", "Where is my OTP?", "How do Warranties work?", "Check Wallet Balance");
        }

        return AiChatDto.Response.builder()
                .reply(reply)
                .intent(intent)
                .quickActions(actions)
                .build();
    }
}
