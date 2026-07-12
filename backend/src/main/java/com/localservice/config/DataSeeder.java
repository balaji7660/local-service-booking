package com.localservice.config;

import com.localservice.model.*;
import com.localservice.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProviderRepository providerRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ServiceRepository serviceRepository;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Admin
        if (!adminRepository.existsByUsername("admin")) {
            Admin defaultAdmin = new Admin("admin", "admin123", "System Administrator", "admin@localservice.com");
            adminRepository.save(defaultAdmin);
            System.out.println("Default admin user seeded.");
        }

        // 2. Seed Categories & Services
        if (categoryRepository.count() == 0) {
            Category cleaning = new Category();
            cleaning.setName("Cleaning");
            cleaning.setDescription("Home and office cleaning services");
            categoryRepository.save(cleaning);

            Category plumbing = new Category();
            plumbing.setName("Plumbing");
            plumbing.setDescription("Pipe and tap repair services");
            categoryRepository.save(plumbing);

            Service deepCleaning = new Service();
            deepCleaning.setName("Deep House Cleaning");
            deepCleaning.setDescription("Complete home sanitization and deep cleaning");
            deepCleaning.setBasePrice(1500.0);
            deepCleaning.setCategory(cleaning);
            serviceRepository.save(deepCleaning);

            Service tapRepair = new Service();
            tapRepair.setName("Standard Tap Repair");
            tapRepair.setDescription("Fixing leaking taps and minor plumbing issues");
            tapRepair.setBasePrice(400.0);
            tapRepair.setCategory(plumbing);
            serviceRepository.save(tapRepair);
            
            System.out.println("Categories and Services seeded.");
        }

        // 3. Seed Users
        if (!userRepository.findByEmail("alice@example.com").isPresent()) {
            User user1 = new User();
            user1.setName("Alice Johnson");
            user1.setMobileNumber("9876543210");
            user1.setPassword("user123");
            user1.setEmail("alice@example.com");
            user1.setLocation("Bangalore");
            userRepository.save(user1);
            System.out.println("Dummy User Alice seeded.");
        }

        // 4. Seed Providers
        if (!providerRepository.findByEmail("speedy@plumbing.com").isPresent()) {
            Provider p1 = new Provider();
            p1.setName("Speedy Plumbers");
            p1.setMobileNumber("9988776655");
            p1.setPassword("provider123");
            p1.setEmail("speedy@plumbing.com");
            p1.setExperience("10 years");
            p1.setServiceType("Plumbing");
            p1.setAvailability(true);
            p1.setBankName("State Bank of India");
            p1.setAccountHolderName("Speedy Plumbers Ltd");
            p1.setAccountNumber("554433221100");
            p1.setIfscCode("SBIN0001234");
            providerRepository.save(p1);
            System.out.println("Dummy Provider Speedy seeded.");
        }
    }
}
