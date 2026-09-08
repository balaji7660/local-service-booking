package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "coin_wallets")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppCoinWallet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false, unique = true)
    private CustomerProfile customer;

    @Column(nullable = false)
    @Builder.Default
    private Integer availableCoins = 0;

    @Column(nullable = false)
    @Builder.Default
    private Integer lifetimeEarned = 0;

    @Column(nullable = false)
    @Builder.Default
    private Integer usedCoins = 0;

    @OneToMany(mappedBy = "coinWallet", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<CoinTransaction> transactions = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
