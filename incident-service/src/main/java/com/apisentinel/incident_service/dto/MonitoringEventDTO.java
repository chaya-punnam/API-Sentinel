package com.apisentinel.incident_service.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.*;

public record MonitoringEventDTO(

        @NotNull
        @Positive
        Long apiId,

        @NotBlank
        @Size(max = 100)
        String apiName,

        @NotBlank
        @Pattern(regexp = "UP|DOWN")
        String status,

        @Size(max = 1000)
        String errorMessage,

        @NotNull
        LocalDateTime checkedAt

) {
}