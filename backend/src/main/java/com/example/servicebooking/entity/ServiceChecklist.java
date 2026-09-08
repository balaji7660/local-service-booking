package com.example.servicebooking.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "service_checklists")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceChecklist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private ServiceCategory category;

    @Column(nullable = false)
    private String taskName;

    @Builder.Default
    private Boolean isMandatory = true;

    private Integer displayOrder;
}
