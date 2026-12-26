package com.selleros.marketplace;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MappingHistoryRepository extends JpaRepository<MappingHistoryEntity, UUID> {
    List<MappingHistoryEntity> findByProjectIdOrderByChangedAtDesc(UUID projectId);
}
