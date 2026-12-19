package com.apisentinel.monitoring_service.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import com.apisentinel.monitoring_service.client.IncidentClient;
import com.apisentinel.monitoring_service.dto.MonitoringEventDTO;
import com.apisentinel.monitoring_service.dto.RegisteredApiDTO;
import com.apisentinel.monitoring_service.entity.MonitoringResult;
import com.apisentinel.monitoring_service.repository.MonitoringRepository;

@Service
public class MonitoringService {

    private final MonitoringRepository monitoringRepository;
    private final RestClient registryClient;
    private final IncidentClient incidentClient;

    // CONSTRUCTOR INJECTION
    public MonitoringService(
            MonitoringRepository monitoringRepository,
            IncidentClient incidentClient,
            @Value("${registry.service.url}") String registryUrl) {

        this.monitoringRepository = monitoringRepository;
        this.incidentClient = incidentClient;
        this.registryClient = createClient(5000, registryUrl);
    }

    // FETCH SINGLE REGISTERED API
    public RegisteredApiDTO getRegisteredApi(Long apiId) {

        try {

            RegisteredApiDTO api = registryClient.get()
                    .uri("/api/endpoints/{id}", apiId)
                    .retrieve()
                    .body(RegisteredApiDTO.class);

            if (api == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Empty response from Registry Service");
            }

            return api;

        } catch (RestClientResponseException e) {

            if (e.getStatusCode().value() == 404) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Registered API not found");
            }

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Registry Service returned an error");

        } catch (RestClientException e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Registry Service unavailable");
        }
    }

    // FETCH ALL REGISTERED APIs
    public List<RegisteredApiDTO> getRegisteredApis() {

        List<RegisteredApiDTO> apis = registryClient.get()
                .uri("/api/endpoints")
                .retrieve()
                .body(new ParameterizedTypeReference<
                        List<RegisteredApiDTO>>() {});

        return apis == null ? List.of() : apis;
    }

    // CHECK MONITORING INTERVAL
    public boolean isMonitoringDue(RegisteredApiDTO api) {

        return monitoringRepository
                .findFirstByApiIdOrderByCheckedAtDesc(api.id())
                .map(lastResult -> {

                    long elapsedSeconds = Duration.between(
                            lastResult.getCheckedAt(),
                            LocalDateTime.now()
                    ).getSeconds();

                    return elapsedSeconds >=
                            api.monitoringIntervalSeconds();

                })
                .orElse(true);
    }

    // CHECK TARGET API
    public MonitoringResult checkApi(Long apiId) {

        RegisteredApiDTO api = getRegisteredApi(apiId);

        // CHECK WHETHER API IS ENABLED
        if (!Boolean.TRUE.equals(api.enabled())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Monitoring is disabled for this API");
        }

        // VALIDATE HTTP METHOD
        if (!"GET".equals(api.httpMethod())
                && !"HEAD".equals(api.httpMethod())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only GET and HEAD monitoring supported");
        }

        // VALIDATE URL
        URI target;

        try {
            target = URI.create(api.url());

        } catch (IllegalArgumentException e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid target URL");
        }

        // LOCAL DEMO ALLOWLIST
        if (!"http".equalsIgnoreCase(target.getScheme())
                || !"localhost".equalsIgnoreCase(target.getHost())
                || target.getPort() != 8080
                || !"/api/health".equals(target.getPath())
                || target.getUserInfo() != null
                || target.getQuery() != null
                || target.getFragment() != null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Target URL is not allowed in demo mode");
        }

        // CREATE MONITORING RESULT
        MonitoringResult result = new MonitoringResult();

        result.setApiId(api.id());
        result.setExpectedStatusCode(api.expectedStatusCode());

        // CONFIGURE TIMEOUT
        int timeout = Math.min(api.timeoutMs(), 30000);

        RestClient targetClient = createClient(timeout, null);

        // START TIME MEASUREMENT
        long startTime = System.nanoTime();

        try {

            // SEND HTTP REQUEST
            Integer actualStatus = targetClient
                    .method(HttpMethod.valueOf(api.httpMethod()))
                    .uri(target)
                    .exchange((request, response) ->
                            response.getStatusCode().value());

            result.setActualStatusCode(actualStatus);

            // COMPARE EXPECTED AND ACTUAL STATUS
            if (api.expectedStatusCode().equals(actualStatus)) {

                result.setStatus("UP");

            } else {

                result.setStatus("DOWN");

                result.setErrorMessage(
                        "Expected " + api.expectedStatusCode()
                        + " but received " + actualStatus);
            }

        } catch (Exception e) {

            result.setStatus("DOWN");

            result.setErrorMessage(
                    "Request failed: "
                    + e.getClass().getSimpleName());
        }

        // CALCULATE RESPONSE TIME
        long endTime = System.nanoTime();

        long responseTime =
                (endTime - startTime) / 1_000_000;

        result.setResponseTimeMs(responseTime);
        result.setCheckedAt(LocalDateTime.now());

        // SAVE MONITORING RESULT
        MonitoringResult savedResult =
                monitoringRepository.save(result);

        // CREATE INCIDENT EVENT
        MonitoringEventDTO event = new MonitoringEventDTO(
                savedResult.getApiId(),
                api.name(),
                savedResult.getStatus(),
                savedResult.getErrorMessage(),
                savedResult.getCheckedAt()
        );

        // SEND EVENT TO INCIDENT SERVICE
        incidentClient.sendMonitoringEvent(event);

        return savedResult;
    }

    // GET PARTICULAR API MONITORING HISTORY
    public List<MonitoringResult> getHistory(Long apiId) {

        return monitoringRepository
                .findByApiIdOrderByCheckedAtDesc(apiId);
    }

    // GET ALL MONITORING RESULTS
    public List<MonitoringResult> getAllResults() {

        return monitoringRepository
                .findAllByOrderByCheckedAtDesc();
    }

    // CREATE HTTP CLIENT
    private RestClient createClient(
            int timeoutMs, String baseUrl) {

        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofMillis(timeoutMs))
                .followRedirects(HttpClient.Redirect.NEVER)
                .build();

        JdkClientHttpRequestFactory factory =
                new JdkClientHttpRequestFactory(httpClient);

        factory.setReadTimeout(Duration.ofMillis(timeoutMs));

        RestClient.Builder builder = RestClient.builder()
                .requestFactory(factory);

        if (baseUrl != null) {
            builder.baseUrl(baseUrl);
        }

        return builder.build();
    }
}