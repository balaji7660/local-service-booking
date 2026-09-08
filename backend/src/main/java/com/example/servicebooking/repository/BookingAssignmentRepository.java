package com.example.servicebooking.repository;

import com.example.servicebooking.entity.BookingAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookingAssignmentRepository extends JpaRepository<BookingAssignment, Long> {
    List<BookingAssignment> findByBookingId(Long bookingId);
    Optional<BookingAssignment> findFirstByBookingIdOrderByCreatedAtDesc(Long bookingId);
    List<BookingAssignment> findByProviderId(Long providerId);
}
