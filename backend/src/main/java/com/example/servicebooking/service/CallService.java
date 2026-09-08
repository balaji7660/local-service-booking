package com.example.servicebooking.service;

import com.example.servicebooking.dto.CallRecordDto;
import com.example.servicebooking.entity.Booking;
import com.example.servicebooking.entity.CallRecord;
import com.example.servicebooking.exception.ResourceNotFoundException;
import com.example.servicebooking.repository.BookingRepository;
import com.example.servicebooking.repository.CallRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CallService {

    private final CallRecordRepository callRecordRepository;
    private final BookingRepository bookingRepository;

    @Transactional
    public CallRecordDto initiateMaskedCall(Long bookingId, String callerRole) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        String receiverRole = "CUSTOMER".equalsIgnoreCase(callerRole) ? "PROVIDER" : "CUSTOMER";

        CallRecord record = CallRecord.builder()
                .booking(booking)
                .callerRole(callerRole)
                .receiverRole(receiverRole)
                .maskedCallerNumber("+91 1800-PRO-01")
                .maskedReceiverNumber("+91 1800-PRO-02")
                .durationSeconds(45) // simulated connected call duration
                .callStatus("COMPLETED")
                .recordingConsentNotified(true)
                .initiatedAt(LocalDateTime.now().minusSeconds(45))
                .endedAt(LocalDateTime.now())
                .build();
        CallRecord saved = callRecordRepository.save(record);

        return mapToDto(saved);
    }

    public List<CallRecordDto> getCallsForBooking(Long bookingId) {
        return callRecordRepository.findByBookingId(bookingId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private CallRecordDto mapToDto(CallRecord c) {
        return CallRecordDto.builder()
                .id(c.getId())
                .bookingId(c.getBooking().getId())
                .callerRole(c.getCallerRole())
                .receiverRole(c.getReceiverRole())
                .maskedCallerNumber(c.getMaskedCallerNumber())
                .maskedReceiverNumber(c.getMaskedReceiverNumber())
                .durationSeconds(c.getDurationSeconds())
                .callStatus(c.getCallStatus())
                .recordingConsentNotified(c.getRecordingConsentNotified())
                .initiatedAt(c.getInitiatedAt())
                .endedAt(c.getEndedAt())
                .build();
    }
}
