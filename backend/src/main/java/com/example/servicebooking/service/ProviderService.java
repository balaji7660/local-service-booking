package com.example.servicebooking.service;

import com.example.servicebooking.dto.*;
import com.example.servicebooking.entity.ProviderAvailability;
import com.example.servicebooking.entity.ProviderProfile;
import com.example.servicebooking.entity.User;
import com.example.servicebooking.entity.VerificationStatus;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.ProviderAvailabilityRepository;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class ProviderService {

    private final ProviderProfileRepository providerProfileRepository;
    private final ProviderAvailabilityRepository availabilityRepository;
    private final UserRepository userRepository;
    private final DistanceCalculationService distanceCalculationService;
    private final ServiceOfferingService serviceOfferingService;

    public List<ProviderProfileDto> searchNearbyProviders(ProviderSearchFilterDto filter) {
        Double userLat = filter.getLatitude() != null ? filter.getLatitude() : 17.4401; // Default Hyderabad
        Double userLon = filter.getLongitude() != null ? filter.getLongitude() : 78.3489;

        List<ProviderProfile> providers = providerProfileRepository.searchProviders(
                filter.getCategoryId(),
                filter.getCity(),
                filter.getMinRating()
        );

        return providers.stream()
                .filter(p -> {
                    if (filter.getQuery() != null && !filter.getQuery().trim().isEmpty()) {
                        String q = filter.getQuery().toLowerCase();
                        boolean matchName = p.getBusinessName().toLowerCase().contains(q);
                        boolean matchDesc = p.getDescription() != null && p.getDescription().toLowerCase().contains(q);
                        boolean matchService = p.getServices().stream().anyMatch(s -> s.getName().toLowerCase().contains(q) || s.getCategory().getName().toLowerCase().contains(q));
                        if (!matchName && !matchDesc && !matchService) {
                            return false;
                        }
                    }

                    if (filter.getAvailableToday() != null && filter.getAvailableToday()) {
                        LocalDate today = LocalDate.now();
                        boolean isWorkingToday = p.getAvailabilities().stream()
                                .anyMatch(a -> a.getDayOfWeek() == today.getDayOfWeek() && a.getActive());
                        if (!isWorkingToday) return false;
                    }

                    if (filter.getMinPrice() != null || filter.getMaxPrice() != null) {
                        boolean hasMatchingPrice = p.getServices().stream().anyMatch(s -> {
                            double price = s.getPrice().doubleValue();
                            if (filter.getMinPrice() != null && price < filter.getMinPrice()) return false;
                            if (filter.getMaxPrice() != null && price > filter.getMaxPrice()) return false;
                            return true;
                        });
                        if (!hasMatchingPrice) return false;
                    }

                    return true;
                })
                .map(p -> {
                    ProviderProfileDto dto = mapToDto(p);
                    if (p.getLatitude() != null && p.getLongitude() != null) {
                        double dist = distanceCalculationService.calculateDistanceKm(userLat, userLon, p.getLatitude(), p.getLongitude());
                        dto.setDistanceKm(dist);
                    } else {
                        dto.setDistanceKm(3.5); // Fallback estimate
                    }
                    return dto;
                })
                .filter(dto -> {
                    if (filter.getMaxDistanceKm() != null && dto.getDistanceKm() != null) {
                        return dto.getDistanceKm() <= filter.getMaxDistanceKm();
                    }
                    return true;
                })
                .sorted((p1, p2) -> {
                    String sort = filter.getSortBy() != null ? filter.getSortBy().toLowerCase() : "distance";
                    switch (sort) {
                        case "rating":
                            return Double.compare(p2.getRating(), p1.getRating());
                        case "experience":
                            return Integer.compare(p2.getExperienceYears(), p1.getExperienceYears());
                        case "price":
                            double minPrice1 = p1.getServices().stream().mapToDouble(s -> s.getPrice().doubleValue()).min().orElse(0.0);
                            double minPrice2 = p2.getServices().stream().mapToDouble(s -> s.getPrice().doubleValue()).min().orElse(0.0);
                            return Double.compare(minPrice1, minPrice2);
                        case "distance":
                        default:
                            return Double.compare(
                                    p1.getDistanceKm() != null ? p1.getDistanceKm() : 999.0,
                                    p2.getDistanceKm() != null ? p2.getDistanceKm() : 999.0
                            );
                    }
                })
                .collect(Collectors.toList());
    }

    public ProviderProfileDto getProviderById(Long id, Double userLat, Double userLon) {
        ProviderProfile provider = providerProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found with ID: " + id));

        ProviderProfileDto dto = mapToDto(provider);
        if (userLat != null && userLon != null && provider.getLatitude() != null && provider.getLongitude() != null) {
            dto.setDistanceKm(distanceCalculationService.calculateDistanceKm(userLat, userLon, provider.getLatitude(), provider.getLongitude()));
        }
        return dto;
    }

    public ProviderProfileDto getProviderByUserId(Long userId) {
        ProviderProfile provider = providerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Provider profile not found for user ID: " + userId));
        return mapToDto(provider);
    }

    @Transactional
    public ProviderProfileDto updateProfile(Long providerId, ProviderProfileDto dto) {
        ProviderProfile provider = providerProfileRepository.findById(providerId)
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found with ID: " + providerId));

        if (dto.getBusinessName() != null) provider.setBusinessName(dto.getBusinessName().trim());
        if (dto.getDescription() != null) provider.setDescription(dto.getDescription());
        if (dto.getPhone() != null) provider.setPhone(dto.getPhone());
        if (dto.getAddress() != null) provider.setAddress(dto.getAddress());
        if (dto.getCity() != null) provider.setCity(dto.getCity());
        if (dto.getState() != null) provider.setState(dto.getState());
        if (dto.getPincode() != null) provider.setPincode(dto.getPincode());
        if (dto.getLatitude() != null) provider.setLatitude(dto.getLatitude());
        if (dto.getLongitude() != null) provider.setLongitude(dto.getLongitude());
        if (dto.getExperienceYears() != null) provider.setExperienceYears(dto.getExperienceYears());
        if (dto.getServiceRadiusKm() != null) provider.setServiceRadiusKm(dto.getServiceRadiusKm());

        return mapToDto(providerProfileRepository.save(provider));
    }

    @Transactional
    public ProviderProfileDto updateAvailabilities(Long providerId, List<ProviderAvailabilityDto> availabilityDtos) {
        ProviderProfile provider = providerProfileRepository.findById(providerId)
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found with ID: " + providerId));

        provider.getAvailabilities().clear();
        for (ProviderAvailabilityDto aDto : availabilityDtos) {
            ProviderAvailability avail = ProviderAvailability.builder()
                    .provider(provider)
                    .dayOfWeek(aDto.getDayOfWeek())
                    .startTime(aDto.getStartTime())
                    .endTime(aDto.getEndTime())
                    .active(aDto.getActive() != null ? aDto.getActive() : true)
                    .build();
            provider.getAvailabilities().add(avail);
        }

        return mapToDto(providerProfileRepository.save(provider));
    }

    @Transactional
    public void setVerificationStatus(Long providerId, VerificationStatus status) {
        ProviderProfile provider = providerProfileRepository.findById(providerId)
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found with ID: " + providerId));
        provider.setVerificationStatus(status);
        providerProfileRepository.save(provider);
    }

    public List<ProviderProfileDto> getAllProviders() {
        return providerProfileRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ProviderProfileDto mapToDto(ProviderProfile provider) {
        return ProviderProfileDto.builder()
                .id(provider.getId())
                .userId(provider.getUser().getId())
                .name(provider.getUser().getName())
                .email(provider.getUser().getEmail())
                .businessName(provider.getBusinessName())
                .description(provider.getDescription())
                .phone(provider.getPhone() != null ? provider.getPhone() : provider.getUser().getPhone())
                .avatarUrl(provider.getUser().getAvatarUrl())
                .address(provider.getAddress())
                .city(provider.getCity())
                .state(provider.getState())
                .pincode(provider.getPincode())
                .latitude(provider.getLatitude())
                .longitude(provider.getLongitude())
                .rating(provider.getRating())
                .reviewCount(provider.getReviewCount())
                .experienceYears(provider.getExperienceYears())
                .verificationStatus(provider.getVerificationStatus())
                .serviceRadiusKm(provider.getServiceRadiusKm())
                .services(serviceOfferingService.getServicesByProvider(provider.getId()))
                .availabilities(availabilityRepository.findByProviderId(provider.getId()).stream().map(a -> ProviderAvailabilityDto.builder()
                        .id(a.getId())
                        .providerId(provider.getId())
                        .dayOfWeek(a.getDayOfWeek())
                        .startTime(a.getStartTime())
                        .endTime(a.getEndTime())
                        .active(a.getActive())
                        .build()).collect(Collectors.toList()))
                .build();
    }
}
