package com.example.servicebooking;

import com.example.servicebooking.dto.AuthRequest;
import com.example.servicebooking.dto.AuthResponse;
import com.example.servicebooking.dto.RegisterRequest;
import com.example.servicebooking.entity.Role;
import com.example.servicebooking.service.AuthService;
import com.example.servicebooking.service.DistanceCalculationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("h2")
class ServiceBookingApplicationTests {

    @Autowired
    private DistanceCalculationService distanceCalculationService;

    @Autowired
    private AuthService authService;

    @Test
    void contextLoads() {
        assertNotNull(distanceCalculationService);
        assertNotNull(authService);
    }

    @Test
    void testHaversineDistanceCalculation() {
        // Distance between Madhapur (17.4483, 78.3915) and Gachibowli (17.4401, 78.3489) ~ 4.6 km
        double distance = distanceCalculationService.calculateDistanceKm(17.4401, 78.3489, 17.4483, 78.3915);
        assertTrue(distance > 3.0 && distance < 6.0, "Distance should be ~4.6 km, but was " + distance);
    }

    @Test
    void testRegistrationAndLoginFlow() {
        String testEmail = "testuser" + System.currentTimeMillis() + "@test.com";

        RegisterRequest regReq = new RegisterRequest();
        regReq.setName("Test User");
        regReq.setEmail(testEmail);
        regReq.setPassword("Password@123");
        regReq.setPhone("+919999988888");
        regReq.setRole(Role.CUSTOMER);
        regReq.setCity("Hyderabad");

        AuthResponse regRes = authService.register(regReq);
        assertNotNull(regRes.getToken());
        assertEquals(Role.CUSTOMER, regRes.getRole());

        AuthRequest loginReq = new AuthRequest();
        loginReq.setEmail(testEmail);
        loginReq.setPassword("Password@123");

        AuthResponse loginRes = authService.login(loginReq);
        assertNotNull(loginRes.getToken());
        assertEquals(regRes.getUserId(), loginRes.getUserId());
    }
}
