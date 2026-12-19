package com.apisentinel.monitoring_service.scheduler;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.apisentinel.monitoring_service.dto.RegisteredApiDTO;
import com.apisentinel.monitoring_service.entity.MonitoringResult;
import com.apisentinel.monitoring_service.service.MonitoringService;

@Component
public class MonitoringScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(
                    MonitoringScheduler.class);

    private final MonitoringService monitoringService;

    // CONSTRUCTOR INJECTION
    public MonitoringScheduler(
            MonitoringService monitoringService) {

        this.monitoringService = monitoringService;
    }

    // AUTOMATIC MONITORING
    @Scheduled(fixedDelay = 10000, initialDelay = 10000)
    public void monitorApis() {

        List<RegisteredApiDTO> apis;

        // FETCH REGISTERED APIs
        try {

            apis = monitoringService.getRegisteredApis();

        } catch (Exception e) {

            logger.warn("Registry Service unavailable");

            return;
        }

        // ITERATE THROUGH REGISTERED APIs
        for (RegisteredApiDTO api : apis) {

            // SKIP DISABLED APIs
            if (!Boolean.TRUE.equals(api.enabled())) {

                continue;
            }

            // SKIP UNAPPROVED DEMO URLs
            if (!"http://localhost:8080/api/health"
                    .equals(api.url())) {

                continue;
            }

            // SKIP UNSUPPORTED HTTP METHODS
            if (!"GET".equals(api.httpMethod())
                    && !"HEAD".equals(api.httpMethod())) {

                continue;
            }

            try {

                // CHECK MONITORING INTERVAL
                if (monitoringService.isMonitoringDue(api)) {

                    // EXECUTE API MONITORING
                    MonitoringResult result =
                            monitoringService.checkApi(api.id());

                    // DISPLAY MONITORING RESULT
                    logger.info(
                        "API ID: {} | Status: {} | Latency: {} ms",
                        api.id(),
                        result.getStatus(),
                        result.getResponseTimeMs()
                    );
                }

            } catch (Exception e) {

                logger.warn(
                    "Monitoring failed for API ID: {}",
                    api.id()
                );
            }
        }
    }
}