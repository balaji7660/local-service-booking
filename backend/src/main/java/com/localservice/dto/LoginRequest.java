package com.localservice.dto;

public class LoginRequest {
    private String mobile;
    private String password;
    private String username;

    // Constructors
    public LoginRequest() {}

    public LoginRequest(String mobile, String password) {
        this.mobile = mobile;
        this.password = password;
    }

    // Getters and Setters
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
}