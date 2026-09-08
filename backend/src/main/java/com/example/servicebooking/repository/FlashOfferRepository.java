package com.example.servicebooking.repository;

import com.example.servicebooking.entity.FlashOffer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface FlashOfferRepository extends JpaRepository<FlashOffer, Long> {

    List<FlashOffer> findByActiveTrueAndExpiresAtAfterAndAvailableSlotsGreaterThan(
            LocalDateTime now, Integer minSlots);
}
