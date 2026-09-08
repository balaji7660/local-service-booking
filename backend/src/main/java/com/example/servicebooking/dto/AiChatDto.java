package com.example.servicebooking.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

public class AiChatDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        private String message;
        private Long currentBookingId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private String reply;
        private String intent; // BOOKING_INQUIRY, WARRANTY_CLAIM, REFUND_HELP, TECHNICAL_DIAGNOSIS, GENERAL
        private List<String> quickActions;
    }
}
