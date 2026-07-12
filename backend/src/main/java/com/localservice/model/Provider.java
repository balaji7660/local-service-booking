package com.localservice.model;

import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;

@Entity
@Table(name = "providers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Provider {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long providerId;

    private String name;
    private String email;
    private String password;
    private String mobileNumber;
    
    // serviceType is kept for backward compatibility if needed, but we use Category/Service now
    private String serviceType; 
    
    private String address;
    private String experience;
    private Double price;
    private String description;
    private Boolean availability = true;
    private Double averageRating = 0.0;
    private Integer totalRatings = 0;

    // Bank Details
    private String bankName;
    private String accountHolderName;
    private String accountNumber;
    private String ifscCode;

    @JsonIgnore
    @OneToMany(mappedBy = "provider", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Booking> bookings;

    @OneToMany(mappedBy = "provider", cascade = CascadeType.ALL)
    private List<ProviderService> providerServices;
}
