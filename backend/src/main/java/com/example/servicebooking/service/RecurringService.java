package com.example.servicebooking.service;

import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecurringService {

    private final RecurringScheduleRepository scheduleRepository;
    private final CustomerProfileRepository customerRepository;
    private final ServiceOfferingRepository serviceRepository;
    private final ProviderProfileRepository providerRepository;

    @Transactional
    public RecurringSchedule createSchedule(Long customerId, Long serviceId, Long providerId, RecurringFrequency frequency, String timeSlot, LocalDate startDate, String address) {
        CustomerProfile customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + customerId));

        ServiceOffering service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found: " + serviceId));

        ProviderProfile provider = providerId != null ? providerRepository.findById(providerId).orElse(null) : null;

        RecurringSchedule schedule = RecurringSchedule.builder()
                .customer(customer)
                .service(service)
                .provider(provider)
                .frequency(frequency != null ? frequency : RecurringFrequency.MONTHLY)
                .preferredTimeSlot(timeSlot != null ? timeSlot : "10:00 - 11:00")
                .nextBookingDate(startDate != null ? startDate : LocalDate.now().plusWeeks(1))
                .serviceAddress(address != null ? address : customer.getAddress())
                .isActive(true)
                .build();

        return scheduleRepository.save(schedule);
    }

    @Transactional(readOnly = true)
    public List<RecurringSchedule> getCustomerSchedules(Long customerId) {
        return scheduleRepository.findByCustomerIdOrderByNextBookingDateAsc(customerId);
    }

    @Transactional
    public RecurringSchedule toggleSchedule(Long scheduleId, boolean active) {
        RecurringSchedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule not found: " + scheduleId));
        schedule.setIsActive(active);
        return scheduleRepository.save(schedule);
    }
}
