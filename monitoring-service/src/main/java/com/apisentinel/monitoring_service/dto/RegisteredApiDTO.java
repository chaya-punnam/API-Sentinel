package com.apisentinel.monitoring_service.dto;

public record RegisteredApiDTO(

        Long id,
        String name,
        String url,
        String httpMethod,
        Integer expectedStatusCode,
        Integer monitoringIntervalSeconds,
        Integer timeoutMs,
        Boolean enabled

) {
}