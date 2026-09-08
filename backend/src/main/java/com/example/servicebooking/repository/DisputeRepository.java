package com.example.servicebooking.repository;

import com.example.servicebooking.entity.Dispute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DisputeRepository extends JpaRepository<Dispute, Long> {
    List<Dispute> findByCustomerId(Long customerId);
    List<Dispute> findByProviderId(Long providerId);
    List<Dispute> findByBookingId(Long bookingId);
    List<Dispute> findByStatus(com.example.servicebooking.entity.DisputeStatus status);
}
