package com.example.servicebooking.repository;

import com.example.servicebooking.entity.ProviderProfile;
import com.example.servicebooking.entity.User;
import com.example.servicebooking.entity.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProviderProfileRepository extends JpaRepository<ProviderProfile, Long> {
    Optional<ProviderProfile> findByUser(User user);
    Optional<ProviderProfile> findByUserId(Long userId);

    List<ProviderProfile> findByVerificationStatus(VerificationStatus status);

    @Query("SELECT DISTINCT p FROM ProviderProfile p " +
           "LEFT JOIN p.services s " +
           "WHERE (:categoryId IS NULL OR s.category.id = :categoryId) " +
           "AND (:city IS NULL OR LOWER(p.city) LIKE LOWER(CONCAT('%', :city, '%'))) " +
           "AND (:minRating IS NULL OR p.rating >= :minRating) " +
           "AND p.verificationStatus = 'VERIFIED'")
    List<ProviderProfile> searchProviders(
            @Param("categoryId") Long categoryId,
            @Param("city") String city,
            @Param("minRating") Double minRating);
}
