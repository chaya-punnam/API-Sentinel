
package com.apisentinel.api_registry_service.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.apisentinel.api_registry_service.entity.ApiEndpoint;

@Repository
public interface ApiRepository extends JpaRepository<ApiEndpoint, Long> {

}
