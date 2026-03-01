package com.localservice.service;

import com.localservice.model.Admin;
import com.localservice.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AdminService { // Changed from AuthService to AdminService

    @Autowired
    private AdminRepository adminRepository;

    public Optional<Admin> loginAdmin(String usernameOrEmail, String password) {
        if (usernameOrEmail.contains("@")) {
            return adminRepository.findByEmailAndPassword(usernameOrEmail, password);
        }
        return adminRepository.findByUsernameAndPassword(usernameOrEmail, password);
    }

    public Optional<Admin> getAdminById(Long adminId) {
        return adminRepository.findById(adminId);
    }

    public boolean adminExists(String username) {
        return adminRepository.existsByUsername(username);
    }
}