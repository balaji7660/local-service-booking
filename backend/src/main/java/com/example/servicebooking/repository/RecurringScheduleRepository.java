package com.example.servicebooking.repository;

import com.example.servicebooking.entity.RecurringSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecurringScheduleRepository extends JpaRepository<RecurringSchedule, Long> {
    List<RecurringSchedule> findByCustomerIdOrderByNextBookingDateAsc(Long customerId);
    List<RecurringSchedule> findByIsActiveTrue();
}
