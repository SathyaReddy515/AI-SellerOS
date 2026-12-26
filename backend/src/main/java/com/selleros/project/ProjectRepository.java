package com.selleros.project;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProjectRepository extends JpaRepository<ProjectEntity, UUID> {
    List<ProjectEntity> findByOrganizationIdOrderByUpdatedAtDesc(UUID organizationId);
    List<ProjectEntity> findByOrganizationIdAndStatusOrderByUpdatedAtDesc(UUID organizationId, String status);
    Optional<ProjectEntity> findByIdAndOrganizationId(UUID id, UUID organizationId);
}
