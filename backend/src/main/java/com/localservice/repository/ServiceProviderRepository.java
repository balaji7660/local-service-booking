package com.localservice.repository;

import com.localservice.model.ServiceProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ServiceProviderRepository extends JpaRepository<ServiceProvider, Long> {
    Optional<ServiceProvider> findByMobileNumber(String mobileNumber);

    Optional<ServiceProvider> findByEmail(String email);

    @Query("SELECT s FROM ServiceProvider s WHERE s.availability = true")
    List<ServiceProvider> findAvailableProviders();

    @Query("SELECT s FROM ServiceProvider s WHERE LOWER(s.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(s.serviceType) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<ServiceProvider> searchProviders(@Param("keyword") String keyword);

    @Query("SELECT DISTINCT s.serviceType FROM ServiceProvider s WHERE s.serviceType IS NOT NULL")
    List<String> findAllServiceTypes();
}
