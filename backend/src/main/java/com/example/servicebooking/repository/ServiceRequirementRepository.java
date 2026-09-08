package com.example.servicebooking.repository;

import com.example.servicebooking.entity.RequirementStatus;
import com.example.servicebooking.entity.ServiceRequirement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceRequirementRepository extends JpaRepository<ServiceRequirement, Long> {
    List<ServiceRequirement> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<ServiceRequirement> findByStatusOrderByCreatedAtDesc(RequirementStatus status);
    List<ServiceRequirement> findByStatusAndCategoryIdOrderByCreatedAtDesc(RequirementStatus status, Long categoryId);
}
