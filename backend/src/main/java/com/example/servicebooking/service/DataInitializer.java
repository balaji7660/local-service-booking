package com.example.servicebooking.service;

import com.example.servicebooking.entity.*;
import com.example.servicebooking.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final ServiceCategoryRepository categoryRepository;
    private final ServiceOfferingRepository serviceRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final ComplaintRepository complaintRepository;
    private final NotificationRepository notificationRepository;
    private final ServiceChecklistRepository checklistRepository;
    private final CityAreaRepository cityAreaRepository;
    private final EvidenceRequirementConfigRepository evidenceConfigRepository;
    private final ServiceEvidenceRepository serviceEvidenceRepository;
    private final FlashOfferRepository flashOfferRepository;
    private final MarketingCampaignRepository campaignRepository;
    private final CouponRepository couponRepository;
    private final ProviderVerificationDocumentRepository verificationDocRepository;
    private final ProviderPayoutRepository payoutRepository;
    private final RefundRepository refundRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed-data.enabled:true}")
    private boolean seedDataEnabled;

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedDataEnabled || userRepository.count() > 0) {
            log.info("Seed data skipped: database already initialized or disabled");
            return;
        }

        log.info("Initializing Seed Data for Localized Service Booking Application...");

        // 1. Create Admin User
        User adminUser = User.builder()
                .name("Super Admin")
                .email("admin@servicebooking.com")
                .password(passwordEncoder.encode("Admin@123"))
                .phone("+919876543210")
                .role(Role.ADMIN)
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(adminUser);

        // 1b. Seed Specialized Portal Users with universal Admin@123 password
        User supportUser = User.builder()
                .name("Priya Mehta (Support Lead)")
                .email("support@servicebooking.com")
                .password(passwordEncoder.encode("Admin@123"))
                .phone("+919800011122")
                .role(Role.SUPPORT_AGENT)
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(supportUser);

        User opsUser = User.builder()
                .name("Vikram Seth (Ops Commander)")
                .email("operations@servicebooking.com")
                .password(passwordEncoder.encode("Admin@123"))
                .phone("+919800022233")
                .role(Role.OPERATIONS_MANAGER)
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(opsUser);

        User financeUser = User.builder()
                .name("Ananya Roy (Head of Finance)")
                .email("finance@servicebooking.com")
                .password(passwordEncoder.encode("Admin@123"))
                .phone("+919800033344")
                .role(Role.FINANCE_ADMIN)
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(financeUser);

        User verificationUser = User.builder()
                .name("Pooja Verma (Trust & Safety)")
                .email("verification@servicebooking.com")
                .password(passwordEncoder.encode("Admin@123"))
                .phone("+919800044455")
                .role(Role.VERIFICATION_AGENT)
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(verificationUser);

        User trustUser = User.builder()
                .name("Pooja Verma (Trust & Safety)")
                .email("trust@servicebooking.com")
                .password(passwordEncoder.encode("Admin@123"))
                .phone("+919800044456")
                .role(Role.VERIFICATION_AGENT)
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(trustUser);

        User marketingUser = User.builder()
                .name("Rohan Gupta (Growth Lead)")
                .email("marketing@servicebooking.com")
                .password(passwordEncoder.encode("Admin@123"))
                .phone("+919800055566")
                .role(Role.MARKETING_MANAGER)
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(marketingUser);

        User growthUser = User.builder()
                .name("Rohan Gupta (Growth Lead)")
                .email("growth@servicebooking.com")
                .password(passwordEncoder.encode("Admin@123"))
                .phone("+919800055567")
                .role(Role.MARKETING_MANAGER)
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(growthUser);


        // 2. Create Demo Customer
        User customerUser = User.builder()
                .name("Balaji Tech")
                .email("balaji@customer.com")
                .password(passwordEncoder.encode("Customer@123"))
                .phone("+919848012345")
                .role(Role.CUSTOMER)
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80")
                .build();
        customerUser = userRepository.save(customerUser);

        CustomerProfile customerProfile = CustomerProfile.builder()
                .user(customerUser)
                .address("Skyline Towers, Flat 804, Gachibowli")
                .city("Hyderabad")
                .state("Telangana")
                .pincode("500032")
                .latitude(17.4401)
                .longitude(78.3489)
                .build();
        customerProfile = customerProfileRepository.save(customerProfile);

        // 3. Create Service Categories
        List<ServiceCategory> categories = Arrays.asList(
                ServiceCategory.builder().name("Electrician").description("Switchboard repair, wiring, fan & light installation").icon("Zap").imageUrl("https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&auto=format&fit=crop&q=80").active(true).build(),
                ServiceCategory.builder().name("Plumbing").description("Pipe leakage, tap repair, bathroom fittings, water motor").icon("Wrench").imageUrl("https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&auto=format&fit=crop&q=80").active(true).build(),
                ServiceCategory.builder().name("AC Repair & Service").description("Deep jet servicing, gas filling, cooling issue fix").icon("Fan").imageUrl("https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=400&auto=format&fit=crop&q=80").active(true).build(),
                ServiceCategory.builder().name("Home Cleaning").description("Deep bathroom cleaning, kitchen degreasing, sofa shampooing").icon("Sparkles").imageUrl("https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&auto=format&fit=crop&q=80").active(true).build(),
                ServiceCategory.builder().name("Appliance Repair").description("Refrigerator, washing machine, microwave & TV repair").icon("Tv").imageUrl("https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&auto=format&fit=crop&q=80").active(true).build(),
                ServiceCategory.builder().name("Painting & Wallcare").description("Interior painting, waterproof texture coating, primer").icon("Paintbrush").imageUrl("https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&auto=format&fit=crop&q=80").active(true).build(),
                ServiceCategory.builder().name("Pest Control").description("Cockroach gel treatment, termite control, bed bug defense").icon("ShieldAlert").imageUrl("https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=400&auto=format&fit=crop&q=80").active(true).build(),
                ServiceCategory.builder().name("Carpentry").description("Door lock repair, furniture assembly, cupboard hinge fix").icon("Hammer").imageUrl("https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=400&auto=format&fit=crop&q=80").active(true).build()
        );
        categories = categoryRepository.saveAll(categories);
        Map<String, ServiceCategory> catMap = new HashMap<>();
        categories.forEach(c -> catMap.put(c.getName(), c));

        // 4. Create Service Providers with realistic GPS coordinates around Hyderabad
        ProviderProfile p1 = createProvider(
                "Suresh Kumar", "electrician@provider.com", "+919811122334",
                "VoltCraft Electrical Solutions", "Certified master electrician with 8+ years experience in domestic & commercial setups. Emergency support available.",
                "Plot 45, Madhapur Main Road", "Hyderabad", "Telangana", "500081",
                17.4483, 78.3915, 4.9, 128, 8,
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
        );

        ProviderProfile p2 = createProvider(
                "Ramesh Varma", "plumber@provider.com", "+919822233445",
                "AquaFlow Plumbing Care", "Fast and spotless plumbing solutions. Expert in pipe leakages, bathroom re-piping, and water heater installs.",
                "Lane 3, Kondapur", "Hyderabad", "Telangana", "500084",
                17.4642, 78.3614, 4.8, 95, 6,
                "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
        );

        ProviderProfile p3 = createProvider(
                "Anita Sharma", "cleaning@provider.com", "+919833344556",
                "SparkleNest Deep Clean", "5-star rated home & kitchen deep cleaning service using eco-friendly non-toxic agents and high-pressure steam.",
                "Road No 36, Jubilee Hills", "Hyderabad", "Telangana", "500033",
                17.4319, 78.4073, 4.9, 210, 5,
                "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
        );

        ProviderProfile p4 = createProvider(
                "Mohammed Imran", "acrepair@provider.com", "+919844455667",
                "CoolBreeze AC Care", "Precision AC servicing, PCB diagnostics, gas leak repair, and superjet cleaning for Split & Window units.",
                "Financial District, Nanakramguda", "Hyderabad", "Telangana", "500032",
                17.4124, 78.3412, 4.7, 84, 7,
                "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80"
        );

        // 5. Add Offerings for each Provider
        List<ServiceOffering> offerings = Arrays.asList(
                // VoltCraft (Electrician)
                ServiceOffering.builder().provider(p1).category(catMap.get("Electrician")).name("Fan Installation & Repair").description("Ceiling/exhaust fan removal, installation with regulator check").price(BigDecimal.valueOf(199.00)).durationMinutes(45).active(true).build(),
                ServiceOffering.builder().provider(p1).category(catMap.get("Electrician")).name("Complete Switchboard Repair").description("Socket replacement, fuse repair & short circuit inspection").price(BigDecimal.valueOf(299.00)).durationMinutes(60).active(true).build(),
                ServiceOffering.builder().provider(p1).category(catMap.get("Electrician")).name("Full Home Electrical Inspection").description("MCB check, load calculation, safety earthing assessment").price(BigDecimal.valueOf(799.00)).durationMinutes(90).active(true).build(),

                // AquaFlow (Plumbing)
                ServiceOffering.builder().provider(p2).category(catMap.get("Plumbing")).name("Tap & Mixer Leakage Repair").description("Washer replacement, cartridge fix & smooth water flow check").price(BigDecimal.valueOf(249.00)).durationMinutes(45).active(true).build(),
                ServiceOffering.builder().provider(p2).category(catMap.get("Plumbing")).name("Drain Blockage Removal").description("Chemical & manual mechanical drain unblocking with anti-clogging flush").price(BigDecimal.valueOf(399.00)).durationMinutes(60).active(true).build(),
                ServiceOffering.builder().provider(p2).category(catMap.get("Plumbing")).name("Geyser / Water Heater Installation").description("Safe wall mounting with high-pressure inlet & outlet connection").price(BigDecimal.valueOf(499.00)).durationMinutes(60).active(true).build(),

                // SparkleNest (Cleaning)
                ServiceOffering.builder().provider(p3).category(catMap.get("Home Cleaning")).name("Deep Bathroom Cleaning").description("Tile descaling, toilet disinfection, mirror polish & drain cleanup").price(BigDecimal.valueOf(499.00)).durationMinutes(90).active(true).build(),
                ServiceOffering.builder().provider(p3).category(catMap.get("Home Cleaning")).name("Full Kitchen Deep Degreasing").description("Chimney surface degreasing, cabinet wiping & gas stove cleaning").price(BigDecimal.valueOf(899.00)).durationMinutes(120).active(true).build(),
                ServiceOffering.builder().provider(p3).category(catMap.get("Home Cleaning")).name("2BHK Full Home Deep Clean").description("Floor scrubbing, window track vacuuming, doors & fan wipe-down").price(BigDecimal.valueOf(2499.00)).durationMinutes(240).active(true).build(),

                // CoolBreeze (AC Repair)
                ServiceOffering.builder().provider(p4).category(catMap.get("AC Repair & Service")).name("Split AC Jet Servicing").description("Deep foam coil wash, blower jet rinse, drain tray clean & filter sanitization").price(BigDecimal.valueOf(499.00)).durationMinutes(60).active(true).build(),
                ServiceOffering.builder().provider(p4).category(catMap.get("AC Repair & Service")).name("AC Gas Refill & Leak Fix").description("Nitrogen pressure testing, brazing, vacuuming & pure R32/R410A gas top-up").price(BigDecimal.valueOf(1899.00)).durationMinutes(90).active(true).build(),
                ServiceOffering.builder().provider(p4).category(catMap.get("AC Repair & Service")).name("AC Uninstallation & Installation").description("Safe refrigerant pump down, bracket mounting & vacuum commissioning").price(BigDecimal.valueOf(1199.00)).durationMinutes(120).active(true).build()
        );
        serviceRepository.saveAll(offerings);

        // 6. Create Completed Booking with Review and Payment for demo customer
        ServiceOffering bookedService = offerings.get(0); // Fan installation
        Booking booking1 = Booking.builder()
                .customer(customerProfile)
                .provider(p1)
                .service(bookedService)
                .bookingDate(LocalDate.now().minusDays(2))
                .startTime(LocalTime.of(10, 0))
                .endTime(LocalTime.of(11, 0))
                .serviceAddress("Skyline Towers, Flat 804, Gachibowli")
                .customerNotes("Please bring standard ladder and testing meter")
                .totalAmount(bookedService.getPrice())
                .bookingStatus(BookingStatus.CONFIRMED)
                .paymentStatus(PaymentStatus.PAID)
                .startOtp("7294")
                .completionOtp("3810")
                .startOtpVerified(false)
                .completionOtpVerified(false)
                .build();

        Payment pay1 = Payment.builder()
                .booking(booking1)
                .amount(bookedService.getPrice())
                .paymentMethod(PaymentMethod.UPI_DEMO)
                .transactionId("TXN-INIT-984210")
                .paymentStatus(PaymentStatus.PAID)
                .paidAt(LocalDateTime.now().minusDays(2))
                .build();
        booking1.setPayment(pay1);

        Review review1 = Review.builder()
                .booking(booking1)
                .customer(customerProfile)
                .provider(p1)
                .rating(5)
                .comment("Excellent work! Arrived right on time and fixed both ceiling fans in under 45 minutes. Very polite and professional.")
                .providerReply("Thank you so much Balaji! Glad I could help.")
                .build();
        booking1.setReview(review1);
        bookingRepository.save(booking1);

        // 7. Create an Upcoming Confirmed Booking
        ServiceOffering acService = offerings.get(9); // AC Jet Servicing
        Booking booking2 = Booking.builder()
                .customer(customerProfile)
                .provider(p4)
                .service(acService)
                .bookingDate(LocalDate.now().plusDays(1))
                .startTime(LocalTime.of(14, 0))
                .endTime(LocalTime.of(15, 0))
                .serviceAddress("Skyline Towers, Flat 804, Gachibowli")
                .customerNotes("Living room split AC cooling has reduced slightly")
                .totalAmount(acService.getPrice())
                .bookingStatus(BookingStatus.CONFIRMED)
                .paymentStatus(PaymentStatus.PAID)
                .startOtp("4816")
                .completionOtp("9253")
                .startOtpVerified(false)
                .completionOtpVerified(false)
                .build();

        Payment pay2 = Payment.builder()
                .booking(booking2)
                .amount(acService.getPrice())
                .paymentMethod(PaymentMethod.MOCK_CARD)
                .transactionId("TXN-INIT-332901")
                .paymentStatus(PaymentStatus.PAID)
                .paidAt(LocalDateTime.now().minusHours(4))
                .build();
        booking2.setPayment(pay2);
        bookingRepository.save(booking2);

        // 8. Create Demo Notifications
        notificationRepository.save(Notification.builder()
                .user(customerUser)
                .title("Booking Confirmed! ✅")
                .message("Your Split AC Jet Servicing with CoolBreeze AC Care is confirmed for tomorrow at 2:00 PM.")
                .type(NotificationType.BOOKING_ACCEPTED)
                .referenceId(booking2.getId())
                .isRead(false)
                .build());

        notificationRepository.save(Notification.builder()
                .user(customerUser)
                .title("Service Completed")
                .message("Fan Installation was successfully completed. Thank you for choosing LocalService!")
                .type(NotificationType.SERVICE_COMPLETED)
                .referenceId(booking1.getId())
                .isRead(true)
                .build());

        // 9. Seed Service Checklists
        ServiceCategory acCat = catMap.get("AC Repair & Service");
        if (acCat != null) {
            checklistRepository.save(com.example.servicebooking.entity.ServiceChecklist.builder()
                    .category(acCat)
                    .taskName("Check air filter & blower wheel cleanliness")
                    .isMandatory(true)
                    .displayOrder(1)
                    .build());
            checklistRepository.save(com.example.servicebooking.entity.ServiceChecklist.builder()
                    .category(acCat)
                    .taskName("Test refrigerant gas pressure & cooling coil temp")
                    .isMandatory(true)
                    .displayOrder(2)
                    .build());
            checklistRepository.save(com.example.servicebooking.entity.ServiceChecklist.builder()
                    .category(acCat)
                    .taskName("Power wash outdoor condenser coil")
                    .isMandatory(true)
                    .displayOrder(3)
                    .build());
            checklistRepository.save(com.example.servicebooking.entity.ServiceChecklist.builder()
                    .category(acCat)
                    .taskName("Verify voltage, electrical grounding & amp draw")
                    .isMandatory(false)
                    .displayOrder(4)
                    .build());
        }

        // 10. Seed Multi-City Areas & Surge Multipliers
        cityAreaRepository.save(com.example.servicebooking.entity.CityArea.builder()
                .cityName("Hyderabad")
                .areaName("Gachibowli Tech Corridor")
                .pincode("500081")
                .surgeMultiplier(new java.math.BigDecimal("1.25"))
                .isActive(true)
                .build());
        cityAreaRepository.save(com.example.servicebooking.entity.CityArea.builder()
                .cityName("Hyderabad")
                .areaName("Hitec City & Cyberabad")
                .pincode("500082")
                .surgeMultiplier(new java.math.BigDecimal("1.15"))
                .isActive(true)
                .build());
        cityAreaRepository.save(com.example.servicebooking.entity.CityArea.builder()
                .cityName("Hyderabad")
                .areaName("Madhapur & Financial District")
                .pincode("500033")
                .surgeMultiplier(java.math.BigDecimal.ONE)
                .isActive(true)
                .build());
        cityAreaRepository.save(com.example.servicebooking.entity.CityArea.builder()
                .cityName("Hyderabad")
                .areaName("Jubilee & Banjara Hills")
                .pincode("500034")
                .surgeMultiplier(java.math.BigDecimal.ONE)
                .isActive(true)
                .build());

        // 11. Seed Evidence Requirement Configs per category
        seedEvidenceConfigs(categories);

        // 12. Seed Sample Evidence for Completed Booking (booking1)
        seedSampleEvidence(booking1, p1, customerProfile, bookedService);

        // 13. Seed Flash Offers
        seedFlashOffers(offerings);

        // 14. Seed Support Tickets & Complaints
        seedSupportTickets(customerProfile, p1, p2, booking1);

        // 15. Seed Marketing Campaigns & Coupons
        seedMarketingData();

        // 16. Seed Verification Documents
        seedVerificationDocuments(Arrays.asList(p1, p2, p3, p4));

        // 17. Seed Finance Data (Payouts & Refunds)
        seedFinanceData(Arrays.asList(p1, p2, p3, p4), booking1, customerProfile);

        log.info("Seed Data Initialization Completed Successfully!");
    }

    private void seedFlashOffers(List<ServiceOffering> offerings) {
        if (offerings.isEmpty()) return;

        FlashOffer f1 = FlashOffer.builder()
                .title("⚡ Flash AC Jet Servicing")
                .subtitle("Deep foam coil wash & 100% bacterial sanitization")
                .service(offerings.get(Math.min(9, offerings.size() - 1)))
                .originalPrice(new BigDecimal("699.00"))
                .offerPrice(new BigDecimal("499.00"))
                .totalSlots(10)
                .availableSlots(6)
                .expiresAt(LocalDateTime.now().plusHours(3).plusMinutes(45))
                .cityZone("Gachibowli Tech Corridor")
                .active(true)
                .build();

        FlashOffer f2 = FlashOffer.builder()
                .title("🧹 Weekend Kitchen Deep Clean")
                .subtitle("Chimney degreasing, cabinet polish & stove clean")
                .service(offerings.get(Math.min(7, offerings.size() - 1)))
                .originalPrice(new BigDecimal("899.00"))
                .offerPrice(new BigDecimal("599.00"))
                .totalSlots(8)
                .availableSlots(3)
                .expiresAt(LocalDateTime.now().plusHours(5).plusMinutes(20))
                .cityZone("Kukatpally Junction")
                .active(true)
                .build();

        flashOfferRepository.saveAll(Arrays.asList(f1, f2));
        log.info("Flash Offers seeded successfully!");
    }


    private ProviderProfile createProvider(
            String name, String email, String phone,
            String businessName, String desc,
            String address, String city, String state, String pincode,
            Double lat, Double lon, Double rating, Integer reviewCount, Integer exp,
            String avatar
    ) {
        User user = User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode("Provider@123"))
                .phone(phone)
                .role(Role.PROVIDER)
                .status(UserStatus.ACTIVE)
                .avatarUrl(avatar)
                .build();
        user = userRepository.save(user);

        ProviderProfile profile = ProviderProfile.builder()
                .user(user)
                .businessName(businessName)
                .description(desc)
                .phone(phone)
                .address(address)
                .city(city)
                .state(state)
                .pincode(pincode)
                .latitude(lat)
                .longitude(lon)
                .rating(rating)
                .reviewCount(reviewCount)
                .experienceYears(exp)
                .verificationStatus(VerificationStatus.VERIFIED)
                .serviceRadiusKm(25.0)
                .build();

        // 7 days availability
        for (DayOfWeek day : DayOfWeek.values()) {
            profile.getAvailabilities().add(ProviderAvailability.builder()
                    .provider(profile)
                    .dayOfWeek(day)
                    .startTime(LocalTime.of(8, 0))
                    .endTime(LocalTime.of(20, 0))
                    .active(day != DayOfWeek.SUNDAY)
                    .build());
        }

        return providerProfileRepository.save(profile);
    }

    private void seedEvidenceConfigs(List<ServiceCategory> categories) {
        for (ServiceCategory cat : categories) {
            boolean isHighEvidence = cat.getName().contains("AC") || cat.getName().contains("Plumbing") || cat.getName().contains("Electrician");
            EvidenceRequirementConfig config = EvidenceRequirementConfig.builder()
                    .category(cat)
                    .minBeforePhotos(isHighEvidence ? 2 : 1)
                    .minDuringPhotos(isHighEvidence ? 1 : 0)
                    .minAfterPhotos(isHighEvidence ? 2 : 1)
                    .videoRequired(isHighEvidence)
                    .maxVideoSeconds(60)
                    .maxFileSizeBytes(10485760L)
                    .customerApprovalRequired(true)
                    .otpCompletionRequired(true)
                    .build();
            evidenceConfigRepository.save(config);
        }
        log.info("Evidence Requirement Configs seeded for {} categories", categories.size());
    }

    private void seedSampleEvidence(Booking booking, ProviderProfile provider, CustomerProfile customer, ServiceOffering service) {
        ServiceEvidence before1 = ServiceEvidence.builder()
                .booking(booking).provider(provider).customer(customer).service(service)
                .evidenceType(EvidenceType.BEFORE_SERVICE)
                .fileUrl("https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&auto=format&fit=crop&q=80")
                .title("Ceiling fan condition before repair")
                .description("Old fan with wobbly bearings and damaged regulator")
                .locationMetadata("Skyline Towers, Flat 804 — 17.4401, 78.3489")
                .fileSizeBytes(245000L).mimeType("image/jpeg")
                .reviewStatus(EvidenceReviewStatus.CUSTOMER_APPROVED).isMandatory(true)
                .build();

        ServiceEvidence before2 = ServiceEvidence.builder()
                .booking(booking).provider(provider).customer(customer).service(service)
                .evidenceType(EvidenceType.BEFORE_SERVICE)
                .fileUrl("https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=80")
                .title("Switchboard area before work")
                .description("Existing wiring condition — switchboard cover removed")
                .locationMetadata("Skyline Towers, Flat 804 — 17.4401, 78.3489")
                .fileSizeBytes(198000L).mimeType("image/jpeg")
                .reviewStatus(EvidenceReviewStatus.CUSTOMER_APPROVED).isMandatory(true)
                .build();

        ServiceEvidence during1 = ServiceEvidence.builder()
                .booking(booking).provider(provider).customer(customer).service(service)
                .evidenceType(EvidenceType.DURING_SERVICE)
                .fileUrl("https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=600&auto=format&fit=crop&q=80")
                .title("New fan motor installation")
                .description("Replacing old motor with ISI-certified replacement")
                .locationMetadata("Skyline Towers, Flat 804 — 17.4401, 78.3489")
                .fileSizeBytes(312000L).mimeType("image/jpeg")
                .reviewStatus(EvidenceReviewStatus.CUSTOMER_APPROVED).isMandatory(false)
                .build();

        ServiceEvidence after1 = ServiceEvidence.builder()
                .booking(booking).provider(provider).customer(customer).service(service)
                .evidenceType(EvidenceType.AFTER_SERVICE)
                .fileUrl("https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop&q=80")
                .title("Fan installed and running smoothly")
                .description("New fan running at all 5 speed levels, no vibration")
                .locationMetadata("Skyline Towers, Flat 804 — 17.4401, 78.3489")
                .fileSizeBytes(285000L).mimeType("image/jpeg")
                .reviewStatus(EvidenceReviewStatus.CUSTOMER_APPROVED).isMandatory(true)
                .build();

        ServiceEvidence partEvidence = ServiceEvidence.builder()
                .booking(booking).provider(provider).customer(customer).service(service)
                .evidenceType(EvidenceType.PART_REPLACEMENT)
                .fileUrl("https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=600&auto=format&fit=crop&q=80")
                .title("Old capacitor replaced")
                .description("Damaged 2.5µF capacitor replaced with 3.0µF Havells capacitor")
                .locationMetadata("Skyline Towers, Flat 804 — 17.4401, 78.3489")
                .fileSizeBytes(175000L).mimeType("image/jpeg")
                .reviewStatus(EvidenceReviewStatus.CUSTOMER_APPROVED).isMandatory(false)
                .partName("Fan Capacitor 3.0µF")
                .partNumber("HVL-CAP-3.0")
                .partType("INSTALLED_NEW_PART")
                .partPrice(BigDecimal.valueOf(120.00))
                .build();

        serviceEvidenceRepository.saveAll(Arrays.asList(before1, before2, during1, after1, partEvidence));

        // Mark booking as evidence approved
        booking.setEvidenceApprovalStatus("CUSTOMER_APPROVED");
        booking.setCompletionApprovedAt(LocalDateTime.now().minusDays(2));
        bookingRepository.save(booking);

        log.info("Sample evidence seeded for booking #{}", booking.getId());
    }

    private void seedSupportTickets(CustomerProfile customer, ProviderProfile p1, ProviderProfile p2, Booking booking) {
        Complaint t1 = Complaint.builder()
                .customer(customer)
                .booking(booking)
                .subject("Electrician did not arrive within scheduled 2-hour window")
                .description("I have been waiting since 10 AM. The pro has not called or reached my house.")
                .priority("URGENT")
                .status(ComplaintStatus.OPEN)
                .assignedTo("Priya Mehta")
                .messagesJson("[{\"sender\":\"customer\",\"name\":\"Aarav Sharma\",\"text\":\"I have been waiting since 10 AM. The pro has not called or reached my house.\",\"time\":\"10:25 AM\"},{\"sender\":\"agent\",\"name\":\"Priya Mehta\",\"text\":\"Hi Aarav, really sorry for the delay. Contacting the pro right now.\",\"time\":\"10:30 AM\",\"isInternal\":false},{\"sender\":\"internal\",\"name\":\"System Log\",\"text\":\"Automated ping sent to Vikram Electricals GPS tracker: Provider is 1.4 km away.\",\"time\":\"10:32 AM\",\"isInternal\":true}]")
                .build();

        Complaint t2 = Complaint.builder()
                .customer(customer)
                .booking(booking)
                .subject("Double charged for kitchen sink pipe replacement")
                .description("My bank shows two debits of ₹1,200 each for booking BK-1008.")
                .priority("HIGH")
                .status(ComplaintStatus.OPEN)
                .assignedTo("Rahul Sen")
                .messagesJson("[{\"sender\":\"customer\",\"name\":\"Pooja Reddy\",\"text\":\"My bank shows two debits of ₹1,200 each for booking BK-1008.\",\"time\":\"9:40 AM\"},{\"sender\":\"agent\",\"name\":\"Rahul Sen\",\"text\":\"We have initiated a reverse trace on Gateway Txn #GT-9921. Refund will reflect in 24h.\",\"time\":\"9:55 AM\",\"isInternal\":false}]")
                .build();

        Complaint t3 = Complaint.builder()
                .customer(customer)
                .booking(booking)
                .subject("Damage to balcony railing during ladder mounting")
                .description("Provider dropped heavy ladder, cracking ceramic railing. Need insurance inspection.")
                .priority("CRITICAL")
                .status(ComplaintStatus.ESCALATED)
                .assignedTo("Senior Lead (Ops)")
                .messagesJson("[{\"sender\":\"customer\",\"name\":\"Dev Patel\",\"text\":\"Provider dropped heavy ladder, cracking ceramic railing. Need insurance inspection.\",\"time\":\"8:30 AM\"},{\"sender\":\"agent\",\"name\":\"Escalations Desk\",\"text\":\"Ticket transferred to Senior Operations & Trust Safety team.\",\"time\":\"8:45 AM\",\"isInternal\":true}]")
                .build();

        Complaint t4 = Complaint.builder()
                .customer(customer)
                .booking(booking)
                .subject("Customer requested cancellation - Full refund verification")
                .description("Had to travel out of town urgently.")
                .priority("LOW")
                .status(ComplaintStatus.RESOLVED)
                .assignedTo("Priya Mehta")
                .resolution("Full refund processed to wallet credit.")
                .messagesJson("[{\"sender\":\"customer\",\"name\":\"Meera Iyer\",\"text\":\"Had to travel out of town urgently.\",\"time\":\"7:30 AM\"}]")
                .build();

        complaintRepository.saveAll(Arrays.asList(t1, t2, t3, t4));
        log.info("Support complaints & tickets seeded.");
    }

    private void seedMarketingData() {
        MarketingCampaign c1 = MarketingCampaign.builder()
                .name("Monsoon Home Care Festival ☔")
                .type("Seasonal")
                .category("Plumbing & Waterproofing")
                .status("RUNNING")
                .couponCode("MONSOON50")
                .discount("Flat ₹150 OFF (Min ₹600)")
                .reach("18,400 Customers")
                .conversions(420)
                .revenueGenerated(new BigDecimal("357000.00"))
                .discountCost(new BigDecimal("63000.00"))
                .roi("5.6x ROI")
                .startDate("01-Aug-2026")
                .endDate("15-Sep-2026")
                .build();

        MarketingCampaign c2 = MarketingCampaign.builder()
                .name("First-Time Pro Booking Welcome ⚡")
                .type("Acquisition")
                .category("All Services")
                .status("RUNNING")
                .couponCode("WELCOME20")
                .discount("20% OFF (Max ₹200)")
                .reach("8,200 New Signups")
                .conversions(890)
                .revenueGenerated(new BigDecimal("623000.00"))
                .discountCost(new BigDecimal("124000.00"))
                .roi("5.0x ROI")
                .startDate("Ongoing")
                .endDate("31-Dec-2026")
                .build();

        MarketingCampaign c3 = MarketingCampaign.builder()
                .name("Diwali Deep Clean Early Bird 🪔")
                .type("Festival / Peak")
                .category("Cleaning & Painting")
                .status("SCHEDULED")
                .couponCode("DIWALI25")
                .discount("25% OFF on Bookings > ₹2000")
                .reach("Targeting 25,000 users")
                .conversions(0)
                .revenueGenerated(BigDecimal.ZERO)
                .discountCost(BigDecimal.ZERO)
                .roi("Expected 6.8x")
                .startDate("15-Oct-2026")
                .endDate("05-Nov-2026")
                .build();

        campaignRepository.saveAll(Arrays.asList(c1, c2, c3));

        Coupon cp1 = Coupon.builder().code("LOCALPRO100").type("Flat Discount").val("₹100 OFF").minOrder(new BigDecimal("499.00")).usageCount(1240).maxUsage(5000).expiryDate(LocalDate.now().plusMonths(2)).active(true).build();
        Coupon cp2 = Coupon.builder().code("ELECTRO15").type("Category Specific").val("15% OFF Electrician").minOrder(new BigDecimal("350.00")).usageCount(620).maxUsage(2000).expiryDate(LocalDate.now().plusMonths(3)).active(true).build();
        Coupon cp3 = Coupon.builder().code("VIPFREESHIP").type("Loyalty Tier").val("100% Free Inspection").minOrder(BigDecimal.ZERO).usageCount(340).maxUsage(1000).expiryDate(LocalDate.now().plusMonths(6)).active(true).build();
        Coupon cp4 = Coupon.builder().code("MONSOON50").type("Seasonal").val("Flat ₹150 OFF").minOrder(new BigDecimal("600.00")).usageCount(420).maxUsage(2000).expiryDate(LocalDate.now().plusMonths(1)).active(true).build();
        Coupon cp5 = Coupon.builder().code("WELCOME20").type("Acquisition").val("20% OFF").minOrder(new BigDecimal("299.00")).usageCount(890).maxUsage(5000).expiryDate(LocalDate.now().plusMonths(4)).active(true).build();

        couponRepository.saveAll(Arrays.asList(cp1, cp2, cp3, cp4, cp5));
        log.info("Marketing campaigns & coupons seeded.");
    }

    private void seedVerificationDocuments(List<ProviderProfile> providers) {
        for (ProviderProfile p : providers) {
            ProviderVerificationDocument d1 = ProviderVerificationDocument.builder()
                    .provider(p)
                    .documentType("Govt Aadhaar ID")
                    .documentNumber("•••• •••• " + (1000 + p.getId() * 111))
                    .status("VERIFIED")
                    .expiry("Lifetime")
                    .previewUrl("https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop")
                    .reviewerNotes("UIDAI XML e-KYC signature match verified.")
                    .build();

            ProviderVerificationDocument d2 = ProviderVerificationDocument.builder()
                    .provider(p)
                    .documentType("PAN Card")
                    .documentNumber("ABCPS" + (8000 + p.getId() * 11) + "K")
                    .status("VERIFIED")
                    .expiry("Lifetime")
                    .previewUrl("https://images.unsplash.com/photo-1618042164219-62c820f10723?w=600&auto=format&fit=crop")
                    .reviewerNotes("NSDL Tax ID database active check passed.")
                    .build();

            ProviderVerificationDocument d3 = ProviderVerificationDocument.builder()
                    .provider(p)
                    .documentType("Trade Technical Certification")
                    .documentNumber("ITI-CERT-2021-" + (100 + p.getId()))
                    .status(p.getId() % 2 == 0 ? "VERIFIED" : "PENDING_REVIEW")
                    .expiry("12-Oct-2027")
                    .previewUrl("https://images.unsplash.com/photo-1589330694653-ded6df03f754?w=600&auto=format&fit=crop")
                    .reviewerNotes("National Skill Development Council verified.")
                    .build();

            ProviderVerificationDocument d4 = ProviderVerificationDocument.builder()
                    .provider(p)
                    .documentType("Police Clearance Certificate")
                    .documentNumber("PCC-HYD-2024-" + (500 + p.getId()))
                    .status(p.getId() % 2 == 0 ? "VERIFIED" : "PENDING_REVIEW")
                    .expiry("Valid for 1 year")
                    .previewUrl("https://images.unsplash.com/photo-1450133064473-71024230f91b?w=600&auto=format&fit=crop")
                    .reviewerNotes("Clean background check issued by Commissionerate.")
                    .build();

            verificationDocRepository.saveAll(Arrays.asList(d1, d2, d3, d4));
        }
        log.info("Provider KYC verification documents seeded.");
    }

    private void seedFinanceData(List<ProviderProfile> providers, Booking booking, CustomerProfile customer) {
        String[] banks = {"HDFC Bank •••• 4821", "ICICI Bank •••• 9920", "SBI •••• 1109", "Axis Bank •••• 3312"};
        BigDecimal[] amounts = {new BigDecimal("14580.00"), new BigDecimal("21340.00"), new BigDecimal("9800.00"), new BigDecimal("16200.00")};
        int[] jobs = {18, 24, 9, 14};

        for (int i = 0; i < providers.size(); i++) {
            ProviderPayout payout = ProviderPayout.builder()
                    .provider(providers.get(i))
                    .bankAccount(banks[i % banks.length])
                    .amount(amounts[i % amounts.length])
                    .cycle("Weekly Payout (Aug 25 - Aug 31)")
                    .status(i == 2 ? "ON_HOLD" : "READY_TO_PROCESS")
                    .completedJobs(jobs[i % jobs.length])
                    .holdReason(i == 2 ? "Pending Tax GSTIN Verification" : null)
                    .build();
            payoutRepository.save(payout);
        }

        Refund r1 = Refund.builder()
                .booking(booking)
                .customer(customer)
                .originalAmount(new BigDecimal("1200.00"))
                .refundAmount(new BigDecimal("1200.00"))
                .reason("Customer double charged due to bank gateway timeout")
                .status(RefundStatus.REQUESTED)
                .destination("WALLET")
                .adminNotes("Under automated gateway reconciliation")
                .build();

        Refund r2 = Refund.builder()
                .booking(booking)
                .customer(customer)
                .originalAmount(new BigDecimal("600.00"))
                .refundAmount(new BigDecimal("600.00"))
                .reason("Cancelled before provider departure (within free window)")
                .status(RefundStatus.REFUNDED)
                .destination("WALLET")
                .adminNotes("Approved - instant wallet credit refunded")
                .build();

        refundRepository.saveAll(Arrays.asList(r1, r2));
        log.info("Finance payouts and refund records seeded.");
    }
}
