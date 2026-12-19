
package com.apisentinel.api_registry_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Pattern;

import org.hibernate.validator.constraints.URL;

public class ApiRequestDTO {

    @NotBlank(message = "API name is required")
    @Size(max = 100, message = "Name cannot exceed 100 characters")
    private String name;

    @NotBlank(message = "API URL is required")
    @Size(max = 2048, message = "URL cannot exceed 2048 characters")
    @URL(message = "Enter a valid URL")
    @Pattern(
        regexp = "^https?://.*$",
        message = "URL must use HTTP or HTTPS"
    )
    private String url;

    @NotBlank(message = "HTTP method is required")
    @Pattern(
        regexp = "GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS",
        message = "Invalid HTTP method"
    )
    private String httpMethod = "GET";

    @NotNull(message = "Expected status code is required")
    @Min(value = 100, message = "Status code must be at least 100")
    @Max(value = 599, message = "Status code cannot exceed 599")
    private Integer expectedStatusCode = 200;

    @NotNull(message = "Monitoring interval is required")
    @Min(value = 30, message = "Monitoring interval must be at least 30 seconds")
    private Integer monitoringIntervalSeconds = 60;

    @NotNull(message = "Timeout is required")
    @Positive(message = "Timeout must be greater than zero")
    private Integer timeoutMs = 5000;

    @NotNull(message = "Enabled status is required")
    private Boolean enabled = true;

    // No-argument constructor
    public ApiRequestDTO() {
    }

    // Getters and Setters

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getHttpMethod() {
        return httpMethod;
    }

    public void setHttpMethod(String httpMethod) {
        this.httpMethod = httpMethod;
    }

    public Integer getExpectedStatusCode() {
        return expectedStatusCode;
    }

    public void setExpectedStatusCode(Integer expectedStatusCode) {
        this.expectedStatusCode = expectedStatusCode;
    }

    public Integer getMonitoringIntervalSeconds() {
        return monitoringIntervalSeconds;
    }

    public void setMonitoringIntervalSeconds(
            Integer monitoringIntervalSeconds) {
        this.monitoringIntervalSeconds = monitoringIntervalSeconds;
    }

    public Integer getTimeoutMs() {
        return timeoutMs;
    }

    public void setTimeoutMs(Integer timeoutMs) {
        this.timeoutMs = timeoutMs;
    }

    public Boolean getEnabled() {
        return enabled;
    }

    public void setEnabled(Boolean enabled) {
        this.enabled = enabled;
    }
}
