package com.example.servicebooking.repository;

import com.example.servicebooking.entity.PlatformConfiguration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PlatformConfigurationRepository extends JpaRepository<PlatformConfiguration, Long> {
    Optional<PlatformConfiguration> findByConfigKey(String configKey);
}
