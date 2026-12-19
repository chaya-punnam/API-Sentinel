package com.apisentinel.monitoring_service.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.apisentinel.monitoring_service.entity.MonitoringResult;
import com.apisentinel.monitoring_service.service.MonitoringService;

@RestController
@RequestMapping("/api/monitoring")
public class MonitoringController {

    private final MonitoringService monitoringService;

    public MonitoringController(
            MonitoringService monitoringService) {

        this.monitoringService = monitoringService;
    }

    // MANUAL API CHECK
    @PostMapping("/check/{apiId}")
    public MonitoringResult checkApi(
            @PathVariable Long apiId) {

        return monitoringService.checkApi(apiId);
    }

    // GET API MONITORING HISTORY
    @GetMapping("/history/{apiId}")
    public List<MonitoringResult> getHistory(
            @PathVariable Long apiId) {

        return monitoringService.getHistory(apiId);
    }

    // GET ALL MONITORING RESULTS
    @GetMapping("/results")
    public List<MonitoringResult> getAllResults() {

        return monitoringService.getAllResults();
    }
}