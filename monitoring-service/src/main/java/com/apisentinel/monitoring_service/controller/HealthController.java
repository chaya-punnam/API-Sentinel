package com.apisentinel.monitoring_service.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    @GetMapping("/api/health")
    public Map<String, String> checkHealth() {

        return Map.of(
                "application", "API Sentinel",
                "service", "Monitoring Service",
                "status", "UP"
        );
    }
}