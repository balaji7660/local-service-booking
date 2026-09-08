package com.example.servicebooking.service;

import com.example.servicebooking.dto.CustomerProfileDto;
import com.example.servicebooking.entity.CustomerProfile;
import com.example.servicebooking.entity.User;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CustomerService {

    private final CustomerProfileRepository customerProfileRepository;
    private final UserRepository userRepository;

    public CustomerProfileDto getCustomerProfile(Long customerId) {
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found with ID: " + customerId));
        return mapToDto(customer);
    }

    public CustomerProfileDto getCustomerByUserId(Long userId) {
        CustomerProfile customer = customerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found for user ID: " + userId));
        return mapToDto(customer);
    }

    @Transactional
    public CustomerProfileDto updateProfile(Long customerId, CustomerProfileDto dto) {
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found with ID: " + customerId));

        if (dto.getName() != null) {
            customer.getUser().setName(dto.getName().trim());
            userRepository.save(customer.getUser());
        }
        if (dto.getPhone() != null) {
            customer.getUser().setPhone(dto.getPhone());
            userRepository.save(customer.getUser());
        }

        if (dto.getAddress() != null) customer.setAddress(dto.getAddress());
        if (dto.getCity() != null) customer.setCity(dto.getCity());
        if (dto.getState() != null) customer.setState(dto.getState());
        if (dto.getPincode() != null) customer.setPincode(dto.getPincode());
        if (dto.getLatitude() != null) customer.setLatitude(dto.getLatitude());
        if (dto.getLongitude() != null) customer.setLongitude(dto.getLongitude());

        return mapToDto(customerProfileRepository.save(customer));
    }

    public List<CustomerProfileDto> getAllCustomers() {
        return customerProfileRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public CustomerProfileDto mapToDto(CustomerProfile customer) {
        User user = customer.getUser();
        return CustomerProfileDto.builder()
                .id(customer.getId())
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatarUrl(user.getAvatarUrl())
                .address(customer.getAddress())
                .city(customer.getCity())
                .state(customer.getState())
                .pincode(customer.getPincode())
                .latitude(customer.getLatitude())
                .longitude(customer.getLongitude())
                .build();
    }
}
