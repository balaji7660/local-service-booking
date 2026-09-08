package com.example.servicebooking.service;

import com.example.servicebooking.entity.AuditLog;
import com.example.servicebooking.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Transactional
    public void recordAction(Long actorUserId, String actorRole, String action, String targetEntity, Long targetId, String details) {
        AuditLog log = AuditLog.builder()
                .actorUserId(actorUserId)
                .actorRole(actorRole != null ? actorRole : "SYSTEM")
                .action(action)
                .targetEntity(targetEntity)
                .targetEntityId(targetId)
                .details(details)
                .ipAddress("127.0.0.1")
                .build();
        auditLogRepository.save(log);
    }

    public List<AuditLog> getRecentLogs() {
        return auditLogRepository.findTop50ByOrderByTimestampDesc();
    }
}
