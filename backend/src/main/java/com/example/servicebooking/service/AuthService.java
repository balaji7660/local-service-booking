package com.example.servicebooking.service;

import com.example.servicebooking.dto.AuthRequest;
import com.example.servicebooking.dto.AuthResponse;
import com.example.servicebooking.dto.RegisterRequest;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.repository.ServiceCategoryRepository;
import com.example.servicebooking.repository.UserRepository;
import com.example.servicebooking.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final ServiceCategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final NotificationService notificationService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new BadRequestException("Email is already registered: " + request.getEmail());
        }

        User user = User.builder()
                .name(request.getName().trim())
                .email(request.getEmail().trim().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(request.getRole())
                .status(UserStatus.ACTIVE)
                .avatarUrl("https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80")
                .build();

        user = userRepository.save(user);

        Long profileId = null;
        String businessName = null;

        if (request.getRole() == Role.CUSTOMER) {
            CustomerProfile customer = CustomerProfile.builder()
                    .user(user)
                    .address(request.getAddress() != null ? request.getAddress() : "Flat 402, Green Meadows")
                    .city(request.getCity() != null ? request.getCity() : "Hyderabad")
                    .state(request.getState() != null ? request.getState() : "Telangana")
                    .pincode(request.getPincode() != null ? request.getPincode() : "500081")
                    .latitude(request.getLatitude() != null ? request.getLatitude() : 17.4401)
                    .longitude(request.getLongitude() != null ? request.getLongitude() : 78.3489)
                    .build();
            customer = customerProfileRepository.save(customer);
            profileId = customer.getId();
        } else if (request.getRole() == Role.PROVIDER) {
            businessName = request.getBusinessName() != null ? request.getBusinessName() : request.getName() + " Pro Services";
            ProviderProfile provider = ProviderProfile.builder()
                    .user(user)
                    .businessName(businessName)
                    .description(request.getDescription() != null ? request.getDescription() : "Professional trusted service expert in " + (request.getCity() != null ? request.getCity() : "Hyderabad"))
                    .phone(request.getPhone())
                    .address(request.getAddress() != null ? request.getAddress() : "Hitech City, Madhapur")
                    .city(request.getCity() != null ? request.getCity() : "Hyderabad")
                    .state(request.getState() != null ? request.getState() : "Telangana")
                    .pincode(request.getPincode() != null ? request.getPincode() : "500081")
                    .latitude(request.getLatitude() != null ? request.getLatitude() : 17.4435)
                    .longitude(request.getLongitude() != null ? request.getLongitude() : 78.3772)
                    .experienceYears(request.getExperienceYears() != null ? request.getExperienceYears() : 4)
                    .rating(5.0)
                    .reviewCount(0)
                    .verificationStatus(VerificationStatus.VERIFIED)
                    .serviceRadiusKm(25.0)
                    .build();

            // Default availabilities: Mon-Sat 08:00 to 19:00
            for (DayOfWeek day : DayOfWeek.values()) {
                if (day != DayOfWeek.SUNDAY) {
                    ProviderAvailability avail = ProviderAvailability.builder()
                            .provider(provider)
                            .dayOfWeek(day)
                            .startTime(LocalTime.of(8, 0))
                            .endTime(LocalTime.of(19, 0))
                            .active(true)
                            .build();
                    provider.getAvailabilities().add(avail);
                }
            }

            if (request.getCategoryId() != null) {
                Optional<ServiceCategory> categoryOpt = categoryRepository.findById(request.getCategoryId());
                if (categoryOpt.isPresent()) {
                    ServiceOffering offering = ServiceOffering.builder()
                            .provider(provider)
                            .category(categoryOpt.get())
                            .name(categoryOpt.get().getName() + " Standard Service")
                            .description("Comprehensive service with genuine parts & 30-day warranty")
                            .price(BigDecimal.valueOf(499.00))
                            .durationMinutes(60)
                            .active(true)
                            .build();
                    provider.getServices().add(offering);
                }
            }

            provider = providerProfileRepository.save(provider);
            profileId = provider.getId();
        }

        notificationService.createNotification(
                user,
                "Welcome to LocalService!",
                "Your account has been successfully created. Explore top-rated local services now.",
                NotificationType.SYSTEM,
                null
        );

        String token = tokenProvider.generateTokenFromUserId(user.getId(), user.getEmail(), user.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .profileId(profileId)
                .businessName(businessName)
                .avatarUrl(user.getAvatarUrl())
                .build();
    }

    public AuthResponse login(AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().trim().toLowerCase(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = tokenProvider.generateToken(authentication);

        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Long profileId = null;
        String businessName = null;

        if (user.getRole() == Role.CUSTOMER) {
            profileId = customerProfileRepository.findByUser(user).map(CustomerProfile::getId).orElse(null);
        } else if (user.getRole() == Role.PROVIDER) {
            Optional<ProviderProfile> provider = providerProfileRepository.findByUser(user);
            if (provider.isPresent()) {
                profileId = provider.get().getId();
                businessName = provider.get().getBusinessName();
            }
        }

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .profileId(profileId)
                .businessName(businessName)
                .avatarUrl(user.getAvatarUrl())
                .build();
    }
}
