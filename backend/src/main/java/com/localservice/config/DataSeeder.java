package com.localservice.config;

import com.localservice.model.Admin;
import com.localservice.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private AdminRepository adminRepository;

    @Override
    public void run(String... args) throws Exception {
        if (!adminRepository.existsByUsername("admin")) {
            Admin defaultAdmin = new Admin("admin", "admin123", "System Administrator", "admin@localservice.com");
            adminRepository.save(defaultAdmin);
            System.out.println("Default admin user seeded successfully.");
        } else {
            System.out.println("Admin user already exists.");
        }
    }
}
