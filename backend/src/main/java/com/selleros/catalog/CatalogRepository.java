package com.selleros.catalog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CatalogRepository extends JpaRepository<CatalogEntity, UUID> {
    List<CatalogEntity> findByOrganizationId(UUID organizationId);
    List<CatalogEntity> findByProjectId(UUID projectId);
    Optional<CatalogEntity> findByIdAndProjectId(UUID id, UUID projectId);
    long countByProjectId(UUID projectId);
}
