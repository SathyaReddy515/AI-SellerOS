package com.selleros.knowledge;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface KnowledgeRepository extends JpaRepository<KnowledgeChunkEntity, UUID> {
    List<KnowledgeChunkEntity> findByOrganizationId(UUID organizationId);
    List<KnowledgeChunkEntity> findByProjectId(UUID projectId);
    Optional<KnowledgeChunkEntity> findByIdAndProjectId(UUID id, UUID projectId);
    List<KnowledgeChunkEntity> findByDocumentType(String documentType);
}
