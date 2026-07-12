package com.localservice.repository;

import com.localservice.model.ProviderService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProviderServiceRepository extends JpaRepository<ProviderService, Long> {
    List<ProviderService> findByProvider_ProviderId(Long providerId);
    List<ProviderService> findByService_ServiceId(Long serviceId);
}
