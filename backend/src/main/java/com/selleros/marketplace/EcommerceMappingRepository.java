package com.selleros.marketplace;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EcommerceMappingRepository extends JpaRepository<EcommerceMappingEntity, UUID> {
    List<EcommerceMappingEntity> findByProjectId(UUID projectId);
    List<EcommerceMappingEntity> findByProjectIdAndChannel(UUID projectId, String channel);
    Optional<EcommerceMappingEntity> findByIdAndProjectId(UUID id, UUID projectId);
    void deleteByProjectIdAndChannel(UUID projectId, String channel);
}
