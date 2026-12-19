package com.apisentinel.incident_service.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.apisentinel.incident_service.dto.MonitoringEventDTO;
import com.apisentinel.incident_service.entity.Incident;
import com.apisentinel.incident_service.service.IncidentService;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentService incidentService;

    public IncidentController(
            IncidentService incidentService) {

        this.incidentService = incidentService;
    }

    // RECEIVE MONITORING EVENT
    @PostMapping("/events")
    public ResponseEntity<Map<String, String>> processEvent(
            @Valid @RequestBody MonitoringEventDTO event) {

        incidentService.processMonitoringEvent(event);

        return ResponseEntity.ok(
                Map.of("message",
                        "Monitoring event processed successfully"));
    }

    // GET ALL INCIDENTS
    @GetMapping
    public List<Incident> getAllIncidents() {

        return incidentService.getAllIncidents();
    }

    // GET OPEN INCIDENTS
    @GetMapping("/open")
    public List<Incident> getOpenIncidents() {

        return incidentService.getOpenIncidents();
    }

    // GET RESOLVED INCIDENTS
    @GetMapping("/resolved")
    public List<Incident> getResolvedIncidents() {

        return incidentService.getResolvedIncidents();
    }

    // GET INCIDENTS BY API ID
    @GetMapping("/api/{apiId}")
    public List<Incident> getIncidentsByApiId(
            @PathVariable Long apiId) {

        return incidentService.getIncidentsByApiId(apiId);
    }

    // HEALTH CHECK
    @GetMapping("/health")
    public Map<String, String> health() {

        return Map.of(
                "application", "API Sentinel",
                "service", "Incident Service",
                "status", "UP"
        );
    }
}