package com.example.servicebooking.repository;

import com.example.servicebooking.entity.EvidenceType;
import com.example.servicebooking.entity.ServiceEvidence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceEvidenceRepository extends JpaRepository<ServiceEvidence, Long> {

    List<ServiceEvidence> findByBookingIdOrderByUploadedAtAsc(Long bookingId);

    List<ServiceEvidence> findByBookingIdAndEvidenceType(Long bookingId, EvidenceType evidenceType);

    long countByBookingIdAndEvidenceType(Long bookingId, EvidenceType evidenceType);

    List<ServiceEvidence> findByProviderIdOrderByUploadedAtDesc(Long providerId);

    long countByProviderId(Long providerId);
}
