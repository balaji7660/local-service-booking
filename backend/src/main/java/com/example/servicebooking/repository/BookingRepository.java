package com.example.servicebooking.repository;

import com.example.servicebooking.entity.Booking;
import com.example.servicebooking.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByCustomerIdOrderByBookingDateDescStartTimeDesc(Long customerId);
    List<Booking> findByProviderIdOrderByBookingDateDescStartTimeDesc(Long providerId);
    List<Booking> findByProviderIdAndBookingDateOrderByStartTimeAsc(Long providerId, LocalDate bookingDate);

    @Query("SELECT COUNT(b) > 0 FROM Booking b " +
           "WHERE b.provider.id = :providerId " +
           "AND b.bookingDate = :bookingDate " +
           "AND b.bookingStatus NOT IN ('CANCELLED', 'REJECTED') " +
           "AND ((b.startTime < :endTime AND b.endTime > :startTime))")
    boolean existsOverlappingBooking(
            @Param("providerId") Long providerId,
            @Param("bookingDate") LocalDate bookingDate,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime);

    long countByBookingStatus(BookingStatus status);
}
