package com.example.servicebooking.controller;

import com.example.servicebooking.dto.AiChatDto;
import com.example.servicebooking.dto.AiDiagnoseResponse;
import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.service.AiAssistantService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiAssistantService aiAssistantService;

    @PostMapping("/diagnose")
    public ResponseEntity<ApiResponse<AiDiagnoseResponse>> diagnose(@RequestBody DiagnoseRequest request) {
        AiDiagnoseResponse response = aiAssistantService.diagnoseSymptoms(request.getSymptoms());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/support-chat")
    public ResponseEntity<ApiResponse<AiChatDto.Response>> chat(@RequestBody AiChatDto.Request request) {
        AiChatDto.Response response = aiAssistantService.processChat(request.getMessage(), request.getCurrentBookingId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Data
    public static class DiagnoseRequest {
        private String symptoms;
    }
}
