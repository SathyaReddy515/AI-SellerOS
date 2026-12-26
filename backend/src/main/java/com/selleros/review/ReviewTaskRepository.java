package com.selleros.review;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReviewTaskRepository extends JpaRepository<ReviewTaskEntity, UUID> {
    List<ReviewTaskEntity> findByOrganizationId(UUID organizationId);
    List<ReviewTaskEntity> findByStatus(String status);
    List<ReviewTaskEntity> findByProjectIdAndStatus(UUID projectId, String status);
    List<ReviewTaskEntity> findByProjectIdAndStatusIn(UUID projectId, Collection<String> statuses);
    Optional<ReviewTaskEntity> findByIdAndProjectId(UUID id, UUID projectId);
    long countByProjectIdAndStatus(UUID projectId, String status);
    long countByProjectIdAndStatusIn(UUID projectId, Collection<String> statuses);
}
