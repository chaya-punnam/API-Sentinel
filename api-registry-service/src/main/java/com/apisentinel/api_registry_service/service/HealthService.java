
package com.apisentinel.api_registry_service.service;

import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class HealthService {

    public Map<String, String> getHealthStatus() {

        return Map.of(
            "application", "API Sentinel",
            "service", "API Registry Service",
            "status", "UP",
            "message", "API Sentinel is running successfully"
        );
    }
}
