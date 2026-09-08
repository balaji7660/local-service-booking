package com.example.servicebooking.repository;

import com.example.servicebooking.entity.AppCoinWallet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AppCoinWalletRepository extends JpaRepository<AppCoinWallet, Long> {
    Optional<AppCoinWallet> findByCustomerId(Long customerId);
}
