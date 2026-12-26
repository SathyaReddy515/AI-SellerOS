package com.selleros.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductRepository extends JpaRepository<CanonicalProductEntity, UUID> {
    List<CanonicalProductEntity> findByOrganizationId(UUID organizationId);
    List<CanonicalProductEntity> findByProjectId(UUID projectId);
    List<CanonicalProductEntity> findByProjectIdAndValidationStatus(UUID projectId, String validationStatus);
    Optional<CanonicalProductEntity> findByIdAndProjectId(UUID id, UUID projectId);
    long countByProjectId(UUID projectId);
    List<CanonicalProductEntity> findByValidationStatus(String validationStatus);
    List<CanonicalProductEntity> findByCatalogId(UUID catalogId);
}
