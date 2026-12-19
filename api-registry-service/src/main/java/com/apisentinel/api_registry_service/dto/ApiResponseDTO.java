
package com.apisentinel.api_registry_service.dto;

import java.time.LocalDateTime;

public class ApiResponseDTO {

    private Long id;
    private String name;
    private String url;
    private String httpMethod;
    private Integer expectedStatusCode;
    private Integer monitoringIntervalSeconds;
    private Integer timeoutMs;
    private Boolean enabled;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // No-argument constructor
    public ApiResponseDTO() {
    }

    // Parameterized constructor
    public ApiResponseDTO(
            Long id,
            String name,
            String url,
            String httpMethod,
            Integer expectedStatusCode,
            Integer monitoringIntervalSeconds,
            Integer timeoutMs,
            Boolean enabled,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.id = id;
        this.name = name;
        this.url = url;
        this.httpMethod = httpMethod;
        this.expectedStatusCode = expectedStatusCode;
        this.monitoringIntervalSeconds = monitoringIntervalSeconds;
        this.timeoutMs = timeoutMs;
        this.enabled = enabled;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    // Getters

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getUrl() {
        return url;
    }

    public String getHttpMethod() {
        return httpMethod;
    }

    public Integer getExpectedStatusCode() {
        return expectedStatusCode;
    }

    public Integer getMonitoringIntervalSeconds() {
        return monitoringIntervalSeconds;
    }

    public Integer getTimeoutMs() {
        return timeoutMs;
    }

    public Boolean getEnabled() {
        return enabled;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
