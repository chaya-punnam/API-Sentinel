package com.apisentinel.monitoring_service.client;

import java.net.http.HttpClient;
import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.apisentinel.monitoring_service.dto.MonitoringEventDTO;

@Component
public class IncidentClient {

    private static final Logger logger =
            LoggerFactory.getLogger(IncidentClient.class);

    private final RestClient incidentClient;

    // CONSTRUCTOR
    public IncidentClient(
            @Value("${incident.service.url}")
            String incidentUrl) {

        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();

        JdkClientHttpRequestFactory factory =
                new JdkClientHttpRequestFactory(httpClient);

        factory.setReadTimeout(Duration.ofSeconds(5));

        this.incidentClient = RestClient.builder()
                .baseUrl(incidentUrl)
                .requestFactory(factory)
                .build();
    }

    // SEND MONITORING EVENT TO INCIDENT SERVICE
    public void sendMonitoringEvent(
            MonitoringEventDTO event) {

        try {

            incidentClient.post()
                    .uri("/api/incidents/events")
                    .body(event)
                    .retrieve()
                    .toBodilessEntity();

            logger.info(
                "Incident event sent | API ID: {} | Status: {}",
                event.apiId(),
                event.status()
            );

        } catch (RestClientException e) {

            logger.warn(
                "Incident event delivery failed | API ID: {} | Error: {}",
                event.apiId(),
                e.getClass().getSimpleName()
            );
        }
    }
}