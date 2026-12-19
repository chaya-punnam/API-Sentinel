package com.apisentinel.api_registry_service.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;

import com.apisentinel.api_registry_service.dto.ApiRequestDTO;
import com.apisentinel.api_registry_service.dto.ApiResponseDTO;
import com.apisentinel.api_registry_service.entity.ApiEndpoint;
import com.apisentinel.api_registry_service.repository.ApiRepository;
import com.apisentinel.api_registry_service.exception.ApiNotFoundException;

@Service
public class ApiService {

    private final ApiRepository apiRepository;
    private final EntityManager entityManager;

    public ApiService(ApiRepository apiRepository,
                      EntityManager entityManager) {
        this.apiRepository = apiRepository;
        this.entityManager = entityManager;
    }

    // GET ALL APIs
    public List<ApiResponseDTO> getAllApis() {

        return apiRepository.findAll()
                .stream()
                .map(this::mapToResponseDTO)
                .toList();
    }

    // GET API BY ID
    public ApiResponseDTO getApiById(Long id) {

        ApiEndpoint api = findApi(id);

        return mapToResponseDTO(api);
    }

    // REGISTER API
    @Transactional
    public ApiResponseDTO registerApi(ApiRequestDTO request) {

        ApiEndpoint api = new ApiEndpoint();

        updateFields(api, request);

        ApiEndpoint savedApi = apiRepository.saveAndFlush(api);

        entityManager.refresh(savedApi);

        return mapToResponseDTO(savedApi);
    }

    // UPDATE API
    @Transactional
    public ApiResponseDTO updateApi(Long id,
                                   ApiRequestDTO request) {

        ApiEndpoint api = findApi(id);

        updateFields(api, request);

        ApiEndpoint updatedApi = apiRepository.saveAndFlush(api);

        entityManager.refresh(updatedApi);

        return mapToResponseDTO(updatedApi);
    }

    // DELETE API
    @Transactional
    public void deleteApi(Long id) {

        ApiEndpoint api = findApi(id);

        apiRepository.delete(api);
    }

    // FIND API OR THROW EXCEPTION
    private ApiEndpoint findApi(Long id) {

        return apiRepository.findById(id)
                .orElseThrow(() -> new ApiNotFoundException(id));
    }

    // REQUEST DTO TO ENTITY FIELDS
    private void updateFields(ApiEndpoint api,
                              ApiRequestDTO request) {

        api.setName(request.getName());
        api.setUrl(request.getUrl());
        api.setHttpMethod(request.getHttpMethod());
        api.setExpectedStatusCode(request.getExpectedStatusCode());
        api.setMonitoringIntervalSeconds(
                request.getMonitoringIntervalSeconds());
        api.setTimeoutMs(request.getTimeoutMs());
        api.setEnabled(request.getEnabled());
    }

    // ENTITY TO RESPONSE DTO
    private ApiResponseDTO mapToResponseDTO(ApiEndpoint api) {

        return new ApiResponseDTO(
                api.getId(),
                api.getName(),
                api.getUrl(),
                api.getHttpMethod(),
                api.getExpectedStatusCode(),
                api.getMonitoringIntervalSeconds(),
                api.getTimeoutMs(),
                api.getEnabled(),
                api.getCreatedAt(),
                api.getUpdatedAt()
        );
    }
}