package com.apisentinel.api_registry_service.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.apisentinel.api_registry_service.dto.ApiRequestDTO;
import com.apisentinel.api_registry_service.dto.ApiResponseDTO;
import com.apisentinel.api_registry_service.service.ApiService;

@RestController
@RequestMapping("/api/endpoints")
public class ApiController {

    private final ApiService apiService;

    public ApiController(ApiService apiService) {
        this.apiService = apiService;
    }

    // GET ALL APIs
    @GetMapping
    public List<ApiResponseDTO> getAllApis() {

        return apiService.getAllApis();
    }

    // GET API BY ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseDTO> getApiById(
            @PathVariable Long id) {

        return ResponseEntity.ok(apiService.getApiById(id));
    }

    // REGISTER API
    @PostMapping
    public ResponseEntity<ApiResponseDTO> registerApi(
            @Valid @RequestBody ApiRequestDTO request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(apiService.registerApi(request));
    }

    // UPDATE API
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseDTO> updateApi(
            @PathVariable Long id,
            @Valid @RequestBody ApiRequestDTO request) {

        return ResponseEntity.ok(
                apiService.updateApi(id, request));
    }

    // DELETE API
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApi(
            @PathVariable Long id) {

        apiService.deleteApi(id);

        return ResponseEntity.noContent().build();
    }
}