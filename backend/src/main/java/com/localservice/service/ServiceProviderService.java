package com.localservice.service;

import com.localservice.model.ServiceProvider;
import com.localservice.repository.ServiceProviderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ServiceProviderService {

    @Autowired
    private ServiceProviderRepository providerRepository;

    public ServiceProvider saveProvider(ServiceProvider provider) {
        return providerRepository.save(provider);
    }

    public Optional<ServiceProvider> getProviderById(Long id) {
        return providerRepository.findById(id);
    }

    public Optional<ServiceProvider> getProviderByEmail(String email) {
        return providerRepository.findByEmail(email);
    }

    public List<ServiceProvider> getAllProviders() {
        return providerRepository.findAll();
    }

    public List<ServiceProvider> getAvailableProviders() {
        return providerRepository.findAvailableProviders();
    }

    public List<ServiceProvider> searchProviders(String keyword) {
        return providerRepository.searchProviders(keyword);
    }

    public List<String> getAllServiceTypes() {
        return providerRepository.findAllServiceTypes();
    }

    public boolean updateAvailability(Long providerId, boolean availability) {
        Optional<ServiceProvider> providerOpt = providerRepository.findById(providerId);
        if (providerOpt.isPresent()) {
            ServiceProvider provider = providerOpt.get();
            provider.setAvailability(availability);
            providerRepository.save(provider);
            return true;
        }
        return false;
    }

    public Optional<ServiceProvider> getProviderByMobile(String mobileNumber) {
    return providerRepository.findByMobileNumber(mobileNumber);
}


    public boolean deleteProvider(Long providerId) {
        if (providerRepository.existsById(providerId)) {
            providerRepository.deleteById(providerId);
            return true;
        }
        return false;
    }
}
