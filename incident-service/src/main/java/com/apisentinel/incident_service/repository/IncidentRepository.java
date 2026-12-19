package com.apisentinel.incident_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.apisentinel.incident_service.entity.Incident;

public interface IncidentRepository
        extends JpaRepository<Incident, Long> {

    Optional<Incident>
        findFirstByApiIdAndStatusOrderByStartedAtDesc(
                Long apiId, String status);

    List<Incident>
        findAllByOrderByStartedAtDesc();

    List<Incident>
        findByStatusOrderByStartedAtDesc(String status);

    List<Incident>
        findByApiIdOrderByStartedAtDesc(Long apiId);
}