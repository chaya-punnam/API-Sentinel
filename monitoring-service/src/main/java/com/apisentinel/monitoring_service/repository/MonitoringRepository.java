package com.apisentinel.monitoring_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.apisentinel.monitoring_service.entity.MonitoringResult;

public interface MonitoringRepository
        extends JpaRepository<MonitoringResult, Long> {

    List<MonitoringResult>
        findByApiIdOrderByCheckedAtDesc(Long apiId);

    List<MonitoringResult>
        findAllByOrderByCheckedAtDesc();

    Optional<MonitoringResult>
        findFirstByApiIdOrderByCheckedAtDesc(Long apiId);
}