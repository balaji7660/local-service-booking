package com.example.servicebooking.service;

import com.example.servicebooking.dto.ComplaintDto;
import com.example.servicebooking.entity.*;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.BookingRepository;
import com.example.servicebooking.repository.ComplaintRepository;
import com.example.servicebooking.repository.CustomerProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final BookingRepository bookingRepository;
    private final NotificationService notificationService;

    @Transactional
    public ComplaintDto createComplaint(Long customerId, ComplaintDto dto) {
        CustomerProfile customer = customerProfileRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        Booking booking = null;
        if (dto.getBookingId() != null) {
            booking = bookingRepository.findById(dto.getBookingId()).orElse(null);
        }

        Complaint complaint = Complaint.builder()
                .customer(customer)
                .booking(booking)
                .subject(dto.getSubject())
                .description(dto.getDescription())
                .status(ComplaintStatus.OPEN)
                .build();

        complaint = complaintRepository.save(complaint);

        notificationService.createNotification(
                customer.getUser(),
                "Support Ticket Raised #" + complaint.getId(),
                "We received your complaint regarding: " + dto.getSubject() + ". Our support team is reviewing it.",
                NotificationType.SYSTEM,
                complaint.getId()
        );

        return mapToDto(complaint);
    }

    public List<ComplaintDto> getCustomerComplaints(Long customerId) {
        return complaintRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<ComplaintDto> getAllComplaints() {
        return complaintRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ComplaintDto resolveComplaint(Long complaintId, ComplaintStatus status, String resolution) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with ID: " + complaintId));

        complaint.setStatus(status);
        complaint.setResolution(resolution);
        complaint = complaintRepository.save(complaint);

        notificationService.createNotification(
                complaint.getCustomer().getUser(),
                "Complaint Status: " + status,
                "Your ticket #" + complaint.getId() + " has been updated: " + resolution,
                NotificationType.SYSTEM,
                complaint.getId()
        );

        return mapToDto(complaint);
    }

    @Transactional
    public ComplaintDto addMessage(Long complaintId, String messageJson) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with ID: " + complaintId));
        String current = complaint.getMessagesJson() != null ? complaint.getMessagesJson() : "[]";
        // Append message JSON or store array
        complaint.setMessagesJson(messageJson);
        complaint = complaintRepository.save(complaint);
        return mapToDto(complaint);
    }

    @Transactional
    public ComplaintDto updateTicket(Long complaintId, ComplaintStatus status, String priority, String assignedTo, String resolution) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with ID: " + complaintId));
        if (status != null) complaint.setStatus(status);
        if (priority != null) complaint.setPriority(priority);
        if (assignedTo != null) complaint.setAssignedTo(assignedTo);
        if (resolution != null) complaint.setResolution(resolution);
        complaint = complaintRepository.save(complaint);
        return mapToDto(complaint);
    }

    public ComplaintDto mapToDto(Complaint complaint) {
        String providerName = null;
        String providerPhone = null;
        if (complaint.getBooking() != null && complaint.getBooking().getProvider() != null) {
            providerName = complaint.getBooking().getProvider().getBusinessName();
            providerPhone = complaint.getBooking().getProvider().getPhone();
        }

        return ComplaintDto.builder()
                .id(complaint.getId())
                .customerId(complaint.getCustomer().getId())
                .customerName(complaint.getCustomer().getUser().getName())
                .customerEmail(complaint.getCustomer().getUser().getEmail())
                .customerPhone(complaint.getCustomer().getUser().getPhone())
                .bookingId(complaint.getBooking() != null ? complaint.getBooking().getId() : null)
                .serviceName(complaint.getBooking() != null ? complaint.getBooking().getService().getName() : "General Support Inquiry")
                .providerName(providerName)
                .providerPhone(providerPhone)
                .priority(complaint.getPriority() != null ? complaint.getPriority() : "URGENT")
                .assignedTo(complaint.getAssignedTo() != null ? complaint.getAssignedTo() : "Priya Mehta")
                .messagesJson(complaint.getMessagesJson())
                .subject(complaint.getSubject())
                .description(complaint.getDescription())
                .status(complaint.getStatus())
                .resolution(complaint.getResolution())
                .createdAt(complaint.getCreatedAt())
                .updatedAt(complaint.getUpdatedAt())
                .build();
    }
}
