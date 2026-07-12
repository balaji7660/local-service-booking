package com.localservice.service;

import com.localservice.model.Provider;
import com.localservice.repository.ProviderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ProviderService {

    @Autowired
    private ProviderRepository providerRepository;

    public Provider saveProvider(Provider provider) {
        return providerRepository.save(provider);
    }

    public Optional<Provider> getProviderById(Long id) {
        return providerRepository.findById(id);
    }

    public Optional<Provider> getProviderByEmail(String email) {
        return providerRepository.findByEmail(email);
    }

    public List<Provider> getAllProviders() {
        return providerRepository.findAll();
    }

    public List<Provider> getAvailableProviders() {
        return providerRepository.findAvailableProviders();
    }

    public List<Provider> searchProviders(String keyword) {
        return providerRepository.searchProviders(keyword);
    }

    public List<String> getAllServiceTypes() {
        return providerRepository.findAllServiceTypes();
    }

    public boolean updateAvailability(Long providerId, boolean availability) {
        Optional<Provider> providerOpt = providerRepository.findById(providerId);
        if (providerOpt.isPresent()) {
            Provider provider = providerOpt.get();
            provider.setAvailability(availability);
            providerRepository.save(provider);
            return true;
        }
        return false;
    }

    public Optional<Provider> getProviderByMobile(String mobileNumber) {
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
