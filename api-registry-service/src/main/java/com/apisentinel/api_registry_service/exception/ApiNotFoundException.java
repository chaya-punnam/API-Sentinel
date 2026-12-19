package com.apisentinel.api_registry_service.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class ApiNotFoundException extends RuntimeException {

    public ApiNotFoundException(Long id) {
        super("API not found with ID: " + id);
    }
}