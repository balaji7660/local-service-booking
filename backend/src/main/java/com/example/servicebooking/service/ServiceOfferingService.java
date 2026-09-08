package com.example.servicebooking.service;

import com.example.servicebooking.dto.ServiceOfferingDto;
import com.example.servicebooking.entity.ProviderProfile;
import com.example.servicebooking.entity.ServiceCategory;
import com.example.servicebooking.entity.ServiceOffering;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.ProviderProfileRepository;
import com.example.servicebooking.repository.ServiceCategoryRepository;
import com.example.servicebooking.repository.ServiceOfferingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ServiceOfferingService {

    private final ServiceOfferingRepository serviceOfferingRepository;
    private final ProviderProfileRepository providerProfileRepository;
    private final ServiceCategoryRepository categoryRepository;

    public List<ServiceOfferingDto> getServicesByProvider(Long providerId) {
        return serviceOfferingRepository.findByProviderIdAndActiveTrue(providerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<ServiceOfferingDto> getAllServicesByProvider(Long providerId) {
        return serviceOfferingRepository.findByProviderId(providerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<ServiceOfferingDto> getServicesByCategory(Long categoryId) {
        return serviceOfferingRepository.findByCategoryIdAndActiveTrue(categoryId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ServiceOfferingDto getServiceById(Long id) {
        ServiceOffering service = serviceOfferingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with ID: " + id));
        return mapToDto(service);
    }

    @Transactional
    public ServiceOfferingDto createService(Long providerId, ServiceOfferingDto dto) {
        ProviderProfile provider = providerProfileRepository.findById(providerId)
                .orElseThrow(() -> new ResourceNotFoundException("Provider not found with ID: " + providerId));

        ServiceCategory category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + dto.getCategoryId()));

        ServiceOffering offering = ServiceOffering.builder()
                .provider(provider)
                .category(category)
                .name(dto.getName().trim())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .durationMinutes(dto.getDurationMinutes() != null ? dto.getDurationMinutes() : 60)
                .active(true)
                .build();

        return mapToDto(serviceOfferingRepository.save(offering));
    }

    @Transactional
    public ServiceOfferingDto updateService(Long serviceId, Long providerId, ServiceOfferingDto dto) {
        ServiceOffering offering = serviceOfferingRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with ID: " + serviceId));

        if (!offering.getProvider().getId().equals(providerId)) {
            throw new ResourceNotFoundException("Service does not belong to this provider");
        }

        if (dto.getCategoryId() != null && !dto.getCategoryId().equals(offering.getCategory().getId())) {
            ServiceCategory category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
            offering.setCategory(category);
        }

        offering.setName(dto.getName().trim());
        offering.setDescription(dto.getDescription());
        offering.setPrice(dto.getPrice());
        if (dto.getDurationMinutes() != null) offering.setDurationMinutes(dto.getDurationMinutes());
        if (dto.getActive() != null) offering.setActive(dto.getActive());

        return mapToDto(serviceOfferingRepository.save(offering));
    }

    @Transactional
    public void deleteService(Long serviceId, Long providerId) {
        ServiceOffering offering = serviceOfferingRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with ID: " + serviceId));

        if (!offering.getProvider().getId().equals(providerId)) {
            throw new ResourceNotFoundException("Service does not belong to this provider");
        }

        offering.setActive(false);
        serviceOfferingRepository.save(offering);
    }

    public ServiceOfferingDto mapToDto(ServiceOffering offering) {
        return ServiceOfferingDto.builder()
                .id(offering.getId())
                .providerId(offering.getProvider().getId())
                .providerBusinessName(offering.getProvider().getBusinessName())
                .categoryId(offering.getCategory().getId())
                .categoryName(offering.getCategory().getName())
                .categoryIcon(offering.getCategory().getIcon())
                .name(offering.getName())
                .description(offering.getDescription())
                .price(offering.getPrice())
                .durationMinutes(offering.getDurationMinutes())
                .active(offering.getActive())
                .build();
    }
}
