package com.localservice.service;

import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AuthService {
    
    public String generateToken() {
        return "token_" + UUID.randomUUID().toString();
    }
    
    public boolean validateToken(String token) {
        return token != null && token.startsWith("token_");
    }
}