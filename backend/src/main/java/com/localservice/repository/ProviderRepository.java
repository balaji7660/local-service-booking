package com.localservice.repository;

import com.localservice.model.Provider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProviderRepository extends JpaRepository<Provider, Long> {
    Optional<Provider> findByMobileNumber(String mobileNumber);
    Optional<Provider> findByEmail(String email);
    Optional<Provider> findByMobileNumberAndPassword(String mobileNumber, String password);

    @Query("SELECT p FROM Provider p WHERE p.availability = true")
    List<Provider> findAvailableProviders();

    @Query("SELECT p FROM Provider p WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.serviceType) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Provider> searchProviders(@Param("keyword") String keyword);

    @Query("SELECT DISTINCT p.serviceType FROM Provider p WHERE p.serviceType IS NOT NULL")
    List<String> findAllServiceTypes();
}
