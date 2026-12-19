package com.apisentinel.incident_service.service;

import java.time.Duration;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.apisentinel.incident_service.dto.MonitoringEventDTO;
import com.apisentinel.incident_service.entity.Incident;
import com.apisentinel.incident_service.repository.IncidentRepository;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;

    public IncidentService(
            IncidentRepository incidentRepository) {

        this.incidentRepository = incidentRepository;
    }

    // PROCESS MONITORING EVENT
    @Transactional
    public void processMonitoringEvent(
            MonitoringEventDTO event) {

        Optional<Incident> openIncident =
                incidentRepository
                .findFirstByApiIdAndStatusOrderByStartedAtDesc(
                        event.apiId(), "OPEN");

        // API IS DOWN
        if ("DOWN".equals(event.status())) {

            // CREATE INCIDENT ONLY IF NO OPEN INCIDENT EXISTS
            if (openIncident.isEmpty()) {

                Incident incident = new Incident();

                incident.setApiId(event.apiId());
                incident.setApiName(event.apiName());
                incident.setStatus("OPEN");
                incident.setErrorMessage(event.errorMessage());
                incident.setStartedAt(event.checkedAt());

                incidentRepository.save(incident);
            }

        }

        // API IS UP
        else if ("UP".equals(event.status())) {

            if (openIncident.isPresent()) {

                Incident incident = openIncident.get();

                // IGNORE RECOVERY EVENTS OLDER THAN INCIDENT
                if (event.checkedAt()
                        .isBefore(incident.getStartedAt())) {
                    return;
                }

                incident.setStatus("RESOLVED");
                incident.setResolvedAt(event.checkedAt());

                long duration = Duration.between(
                        incident.getStartedAt(),
                        event.checkedAt()
                ).getSeconds();

                incident.setDurationSeconds(duration);

                incidentRepository.save(incident);
            }
        }
    }

    // GET ALL INCIDENTS
    public List<Incident> getAllIncidents() {

        return incidentRepository
                .findAllByOrderByStartedAtDesc();
    }

    // GET OPEN INCIDENTS
    public List<Incident> getOpenIncidents() {

        return incidentRepository
                .findByStatusOrderByStartedAtDesc("OPEN");
    }

    // GET RESOLVED INCIDENTS
    public List<Incident> getResolvedIncidents() {

        return incidentRepository
                .findByStatusOrderByStartedAtDesc("RESOLVED");
    }

    // GET INCIDENTS FOR PARTICULAR API
    public List<Incident> getIncidentsByApiId(Long apiId) {

        return incidentRepository
                .findByApiIdOrderByStartedAtDesc(apiId);
    }
}