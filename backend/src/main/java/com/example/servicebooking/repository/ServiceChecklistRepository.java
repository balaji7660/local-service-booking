package com.example.servicebooking.repository;

import com.example.servicebooking.entity.ServiceChecklist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceChecklistRepository extends JpaRepository<ServiceChecklist, Long> {
    List<ServiceChecklist> findByCategoryIdOrderByDisplayOrderAsc(Long categoryId);
}
