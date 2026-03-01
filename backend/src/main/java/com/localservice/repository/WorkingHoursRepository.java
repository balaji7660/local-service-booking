package com.localservice.repository;

import com.localservice.model.WorkingHours;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkingHoursRepository extends JpaRepository<WorkingHours, Long> {
    List<WorkingHours> findByServiceProviderProviderId(Long providerId);
    void deleteByServiceProviderProviderId(Long providerId);
}