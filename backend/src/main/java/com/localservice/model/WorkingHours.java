package com.localservice.model;

import javax.persistence.*;
import java.time.LocalTime;

@Entity
@Table(name = "provider_working_hours")
public class WorkingHours {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long workingHoursId;
    
    @ManyToOne
    @JoinColumn(name = "provider_id", nullable = false)
    private ServiceProvider serviceProvider;
    
    @Column(nullable = false)
    private Integer dayOfWeek; // 1=Sunday, 2=Monday, etc.
    
    @Column(nullable = false)
    private LocalTime startTime;
    
    @Column(nullable = false)
    private LocalTime endTime;

    // Constructors
    public WorkingHours() {}

    public WorkingHours(ServiceProvider serviceProvider, Integer dayOfWeek, 
                       LocalTime startTime, LocalTime endTime) {
        this.serviceProvider = serviceProvider;
        this.dayOfWeek = dayOfWeek;
        this.startTime = startTime;
        this.endTime = endTime;
    }

    // Getters and Setters
    public Long getWorkingHoursId() { return workingHoursId; }
    public void setWorkingHoursId(Long workingHoursId) { this.workingHoursId = workingHoursId; }
    
    public ServiceProvider getServiceProvider() { return serviceProvider; }
    public void setServiceProvider(ServiceProvider serviceProvider) { this.serviceProvider = serviceProvider; }
    
    public Integer getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(Integer dayOfWeek) { this.dayOfWeek = dayOfWeek; }
    
    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
    
    public LocalTime getEndTime() { return endTime; }
    public void setEndTime(LocalTime endTime) { this.endTime = endTime; }
}