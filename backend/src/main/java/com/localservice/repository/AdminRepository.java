package com.localservice.repository;

import com.localservice.model.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AdminRepository extends JpaRepository<Admin, Long> {
    Optional<Admin> findByUsername(String username);

    Optional<Admin> findByUsernameAndPassword(String username, String password);

    Optional<Admin> findByEmailAndPassword(String email, String password);

    boolean existsByUsername(String username);
}