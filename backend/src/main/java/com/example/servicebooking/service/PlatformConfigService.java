package com.example.servicebooking.service;

import com.example.servicebooking.dto.PlatformConfigDto;
import com.example.servicebooking.entity.PlatformConfiguration;
import com.example.servicebooking.repository.PlatformConfigurationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlatformConfigService {

    private final PlatformConfigurationRepository configRepository;

    public String getValue(String key, String defaultValue) {
        return configRepository.findByConfigKey(key)
                .map(PlatformConfiguration::getConfigValue)
                .orElse(defaultValue);
    }

    public List<PlatformConfigDto> getAllConfigs() {
        // If empty, initialize defaults
        if (configRepository.count() == 0) {
            initDefaultConfigs();
        }
        return configRepository.findAll()
                .stream()
                .map(c -> PlatformConfigDto.builder()
                        .id(c.getId())
                        .configKey(c.getConfigKey())
                        .configValue(c.getConfigValue())
                        .description(c.getDescription())
                        .updatedAt(c.getUpdatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public PlatformConfigDto setConfig(String key, String value, String description) {
        PlatformConfiguration config = configRepository.findByConfigKey(key)
                .orElseGet(() -> PlatformConfiguration.builder().configKey(key).build());

        config.setConfigValue(value);
        if (description != null) config.setDescription(description);
        PlatformConfiguration saved = configRepository.save(config);

        return PlatformConfigDto.builder()
                .id(saved.getId())
                .configKey(saved.getConfigKey())
                .configValue(saved.getConfigValue())
                .description(saved.getDescription())
                .updatedAt(saved.getUpdatedAt())
                .build();
    }

    @Transactional
    public void initDefaultConfigs() {
        saveIfAbsent("commission.standard.percent", "15", "Platform commission percentage on standard services");
        saveIfAbsent("commission.emergency.percent", "18", "Platform commission percentage on emergency services");
        saveIfAbsent("fee.emergency.amount", "199.00", "Flat fee added for urgent / emergency bookings");
        saveIfAbsent("fee.platform.amount", "20.00", "Standard platform convenience fee");
        saveIfAbsent("coins.earn.rate", "5", "Loyalty coins awarded per ₹100 spent");
        saveIfAbsent("coins.max.redemption.percent", "20", "Max percentage of booking base amount payable via coins");
        saveIfAbsent("tax.standard.amount", "36.00", "Standard booking tax in INR");
    }

    private void saveIfAbsent(String key, String value, String desc) {
        if (configRepository.findByConfigKey(key).isEmpty()) {
            configRepository.save(PlatformConfiguration.builder()
                    .configKey(key)
                    .configValue(value)
                    .description(desc)
                    .build());
        }
    }
}
