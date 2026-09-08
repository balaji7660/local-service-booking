package com.example.servicebooking.repository;

import com.example.servicebooking.entity.DigitalServiceReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DigitalServiceReportRepository extends JpaRepository<DigitalServiceReport, Long> {
    Optional<DigitalServiceReport> findByBookingId(Long bookingId);
}
