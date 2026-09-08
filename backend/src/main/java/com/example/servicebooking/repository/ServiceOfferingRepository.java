package com.example.servicebooking.repository;

import com.example.servicebooking.entity.ServiceOffering;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceOfferingRepository extends JpaRepository<ServiceOffering, Long> {
    List<ServiceOffering> findByProviderIdAndActiveTrue(Long providerId);
    List<ServiceOffering> findByCategoryIdAndActiveTrue(Long categoryId);
    List<ServiceOffering> findByProviderId(Long providerId);
    List<ServiceOffering> findByCategoryId(Long categoryId);
}
