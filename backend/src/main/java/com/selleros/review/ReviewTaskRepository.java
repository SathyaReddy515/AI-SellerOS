package com.selleros.review;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReviewTaskRepository extends JpaRepository<ReviewTaskEntity, UUID> {
    List<ReviewTaskEntity> findByOrganizationId(UUID organizationId);
    List<ReviewTaskEntity> findByStatus(String status);
}
