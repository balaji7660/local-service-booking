package com.example.servicebooking.repository;

import com.example.servicebooking.entity.CityArea;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CityAreaRepository extends JpaRepository<CityArea, Long> {
    List<CityArea> findByCityNameIgnoreCase(String cityName);
    Optional<CityArea> findByPincode(String pincode);
    List<CityArea> findByIsActiveTrue();
}
