
package com.apisentinel.api_registry_service.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "api_endpoints")
public class ApiEndpoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 2048)
    private String url;

    @Column(name = "http_method",
            nullable = false, length = 10)
    private String httpMethod = "GET";

    @Column(name = "expected_status_code",
            nullable = false)
    private Integer expectedStatusCode = 200;

    @Column(name = "monitoring_interval_seconds",
            nullable = false)
    private Integer monitoringIntervalSeconds = 60;

    @Column(name = "timeout_ms", nullable = false)
    private Integer timeoutMs = 5000;

    @Column(nullable = false)
    private Boolean enabled = true;

    @Column(name = "created_at",
            insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at",
            insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    // No-argument constructor
    public ApiEndpoint() {
    }

    // ID Getter
    public Long getId() {
        return id;
    }

    // Name Getter and Setter
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    // URL Getter and Setter
    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    // HTTP Method Getter and Setter
    public String getHttpMethod() {
        return httpMethod;
    }

    public void setHttpMethod(String httpMethod) {
        this.httpMethod = httpMethod;
    }

    // Expected Status Code Getter and Setter
    public Integer getExpectedStatusCode() {
        return expectedStatusCode;
    }

    public void setExpectedStatusCode(Integer expectedStatusCode) {
        this.expectedStatusCode = expectedStatusCode;
    }

    // Monitoring Interval Getter and Setter
    public Integer getMonitoringIntervalSeconds() {
        return monitoringIntervalSeconds;
    }

    public void setMonitoringIntervalSeconds(
            Integer monitoringIntervalSeconds) {
        this.monitoringIntervalSeconds = monitoringIntervalSeconds;
    }

    // Timeout Getter and Setter
    public Integer getTimeoutMs() {
        return timeoutMs;
    }

    public void setTimeoutMs(Integer timeoutMs) {
        this.timeoutMs = timeoutMs;
    }

    // Enabled Getter and Setter
    public Boolean getEnabled() {
        return enabled;
    }

    public void setEnabled(Boolean enabled) {
        this.enabled = enabled;
    }

    // Created Time Getter
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    // Updated Time Getter
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
