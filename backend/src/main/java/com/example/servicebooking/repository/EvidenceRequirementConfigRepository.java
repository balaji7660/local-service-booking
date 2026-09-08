package com.example.servicebooking.repository;

import com.example.servicebooking.entity.EvidenceRequirementConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EvidenceRequirementConfigRepository extends JpaRepository<EvidenceRequirementConfig, Long> {

    Optional<EvidenceRequirementConfig> findByCategoryId(Long categoryId);
}
