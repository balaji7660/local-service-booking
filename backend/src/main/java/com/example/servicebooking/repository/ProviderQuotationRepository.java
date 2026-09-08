package com.example.servicebooking.repository;

import com.example.servicebooking.entity.ProviderQuotation;
import com.example.servicebooking.entity.QuotationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProviderQuotationRepository extends JpaRepository<ProviderQuotation, Long> {
    List<ProviderQuotation> findByRequirementIdOrderByTotalAmountAsc(Long requirementId);
    List<ProviderQuotation> findByProviderIdOrderByCreatedAtDesc(Long providerId);
    Optional<ProviderQuotation> findByRequirementIdAndProviderId(Long requirementId, Long providerId);
    List<ProviderQuotation> findByRequirementIdAndStatus(Long requirementId, QuotationStatus status);
}
