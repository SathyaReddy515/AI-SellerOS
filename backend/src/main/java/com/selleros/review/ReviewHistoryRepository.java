package com.selleros.review;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReviewHistoryRepository extends JpaRepository<ReviewHistoryEntity, UUID> {
    List<ReviewHistoryEntity> findByProjectIdOrderByReviewedAtDesc(UUID projectId);
}
