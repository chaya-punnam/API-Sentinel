package com.apisentinel.monitoring_service.dto;

import java.time.LocalDateTime;

public record MonitoringEventDTO(
        Long apiId,
        String apiName,
        String status,
        String errorMessage,
        LocalDateTime checkedAt
) {
}