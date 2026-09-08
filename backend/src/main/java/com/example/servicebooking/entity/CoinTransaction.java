package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "coin_transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CoinTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coin_wallet_id", nullable = false)
    private AppCoinWallet coinWallet;

    @Column(nullable = false, length = 20)
    private String type; // EARN, REDEEM, BONUS, REFUND, EXPIRY

    @Column(nullable = false)
    private Integer coins;

    @Column(length = 255)
    private String description;

    private Long bookingId;

    @CreationTimestamp
    private LocalDateTime timestamp;
}
