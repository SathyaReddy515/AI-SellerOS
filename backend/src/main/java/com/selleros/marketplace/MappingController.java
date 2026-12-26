package com.selleros.marketplace;

import com.selleros.project.ProjectAuthorizationService;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.ZonedDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/mappings")
public class MappingController {

    private final EcommerceMappingRepository mappingRepository;
    private final MappingHistoryRepository historyRepository;
    private final ProjectAuthorizationService authService;

    public MappingController(
            EcommerceMappingRepository mappingRepository,
            MappingHistoryRepository historyRepository,
            ProjectAuthorizationService authService
    ) {
        this.mappingRepository = mappingRepository;
        this.historyRepository = historyRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<EcommerceMappingEntity>> getProjectMappings(
            @PathVariable("projectId") UUID projectId,
            @RequestParam(value = "channel", required = false) String channel
    ) {
        authService.verifyProjectAccess(projectId);
        List<EcommerceMappingEntity> mappings = (channel != null && !channel.isBlank())
                ? mappingRepository.findByProjectIdAndChannel(projectId, channel)
                : mappingRepository.findByProjectId(projectId);
        return ResponseEntity.ok(mappings);
    }

    @PostMapping
    @Transactional
    public ResponseEntity<EcommerceMappingEntity> createMapping(
            @PathVariable("projectId") UUID projectId,
            @RequestBody Map<String, Object> body
    ) {
        authService.verifyProjectAccess(projectId);
        String channel = (String) body.getOrDefault("channel", "Amazon");
        String canonicalField = (String) body.get("canonicalField");
        String targetField = (String) body.get("targetField");
        String targetType = (String) body.getOrDefault("targetType", "String");
        String rule = (String) body.getOrDefault("transformationRule", "DIRECT");
        String customFormula = (String) body.get("customFormula");
        Boolean isMandatory = Boolean.TRUE.equals(body.get("isMandatory"));

        if (canonicalField == null || canonicalField.isBlank() || targetField == null || targetField.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        EcommerceMappingEntity entity = new EcommerceMappingEntity(
                projectId, channel, canonicalField.trim(), targetField.trim(),
                targetType, rule, customFormula, isMandatory, "CUSTOM_RULE"
        );
        EcommerceMappingEntity saved = mappingRepository.save(entity);

        historyRepository.save(new MappingHistoryEntity(
                projectId, channel, "CREATED",
                "Added mapping: " + canonicalField + " -> " + targetField + " (" + rule + ")",
                authService.resolveCurrentActorEmail()
        ));

        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{mappingId}")
    @Transactional
    public ResponseEntity<EcommerceMappingEntity> updateMapping(
            @PathVariable("projectId") UUID projectId,
            @PathVariable("mappingId") UUID mappingId,
            @RequestBody Map<String, Object> body
    ) {
        authService.verifyProjectAccess(projectId);
        return mappingRepository.findByIdAndProjectId(mappingId, projectId).map(existing -> {
            if (body.containsKey("canonicalField")) existing.setCanonicalField((String) body.get("canonicalField"));
            if (body.containsKey("targetField")) existing.setTargetField((String) body.get("targetField"));
            if (body.containsKey("targetType")) existing.setTargetType((String) body.get("targetType"));
            if (body.containsKey("transformationRule")) existing.setTransformationRule((String) body.get("transformationRule"));
            if (body.containsKey("customFormula")) existing.setCustomFormula((String) body.get("customFormula"));
            existing.setLastModified(ZonedDateTime.now());
            EcommerceMappingEntity saved = mappingRepository.save(existing);

            historyRepository.save(new MappingHistoryEntity(
                    projectId, existing.getChannel(), "UPDATED",
                    "Updated mapping: " + existing.getCanonicalField() + " -> " + existing.getTargetField(),
                    authService.resolveCurrentActorEmail()
            ));
            return ResponseEntity.ok(saved);
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{mappingId}")
    @Transactional
    public ResponseEntity<Map<String, String>> deleteMapping(
            @PathVariable("projectId") UUID projectId,
            @PathVariable("mappingId") UUID mappingId
    ) {
        authService.verifyProjectAccess(projectId);
        return mappingRepository.findByIdAndProjectId(mappingId, projectId).map(existing -> {
            mappingRepository.delete(existing);
            historyRepository.save(new MappingHistoryEntity(
                    projectId, existing.getChannel(), "DELETED",
                    "Removed mapping: " + existing.getCanonicalField() + " -> " + existing.getTargetField(),
                    authService.resolveCurrentActorEmail()
            ));
            return ResponseEntity.ok(Map.of("status", "DELETED", "id", mappingId.toString()));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/history")
    public ResponseEntity<List<MappingHistoryEntity>> getMappingHistory(@PathVariable("projectId") UUID projectId) {
        authService.verifyProjectAccess(projectId);
        return ResponseEntity.ok(historyRepository.findByProjectIdOrderByChangedAtDesc(projectId));
    }
}
