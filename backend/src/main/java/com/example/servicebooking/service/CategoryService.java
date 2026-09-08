package com.example.servicebooking.service;

import com.example.servicebooking.dto.ServiceCategoryDto;
import com.example.servicebooking.entity.ServiceCategory;
import com.example.servicebooking.exception.BadRequestException;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.ServiceCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryService {

    private final ServiceCategoryRepository categoryRepository;

    public List<ServiceCategoryDto> getAllActiveCategories() {
        return categoryRepository.findByActiveTrue()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<ServiceCategoryDto> getAllCategories() {
        return categoryRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ServiceCategoryDto getCategoryById(Long id) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
        return mapToDto(category);
    }

    @Transactional
    public ServiceCategoryDto createCategory(ServiceCategoryDto dto) {
        if (categoryRepository.findByName(dto.getName().trim()).isPresent()) {
            throw new BadRequestException("Category already exists with name: " + dto.getName());
        }

        ServiceCategory category = ServiceCategory.builder()
                .name(dto.getName().trim())
                .description(dto.getDescription())
                .icon(dto.getIcon() != null ? dto.getIcon() : "Sparkles")
                .imageUrl(dto.getImageUrl())
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();

        return mapToDto(categoryRepository.save(category));
    }

    @Transactional
    public ServiceCategoryDto updateCategory(Long id, ServiceCategoryDto dto) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));

        category.setName(dto.getName().trim());
        category.setDescription(dto.getDescription());
        if (dto.getIcon() != null) category.setIcon(dto.getIcon());
        if (dto.getImageUrl() != null) category.setImageUrl(dto.getImageUrl());
        if (dto.getActive() != null) category.setActive(dto.getActive());

        return mapToDto(categoryRepository.save(category));
    }

    @Transactional
    public void deleteCategory(Long id) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
        category.setActive(false);
        categoryRepository.save(category);
    }

    public ServiceCategoryDto mapToDto(ServiceCategory category) {
        return ServiceCategoryDto.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .icon(category.getIcon())
                .imageUrl(category.getImageUrl())
                .active(category.getActive())
                .serviceCount(0)
                .build();
    }
}
