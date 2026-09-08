package com.example.servicebooking.repository;

import com.example.servicebooking.entity.Refund;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RefundRepository extends JpaRepository<Refund, Long> {
    List<Refund> findByCustomerId(Long customerId);
    List<Refund> findByBookingId(Long bookingId);
    List<Refund> findByStatus(com.example.servicebooking.entity.RefundStatus status);
}
