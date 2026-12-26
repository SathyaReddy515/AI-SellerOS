package com.selleros.project;

import com.selleros.catalog.CatalogRepository;
import com.selleros.marketplace.EcommerceMappingEntity;
import com.selleros.marketplace.EcommerceMappingRepository;
import com.selleros.product.ProductRepository;
import com.selleros.review.ReviewTaskRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.ZonedDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/v1/projects")
public class ProjectController {

    private final ProjectRepository projectRepository;
    private final ProjectAuthorizationService authService;
    private final ProductRepository productRepository;
    private final CatalogRepository catalogRepository;
    private final ReviewTaskRepository reviewTaskRepository;
    private final EcommerceMappingRepository mappingRepository;

    public ProjectController(
            ProjectRepository projectRepository,
            ProjectAuthorizationService authService,
            ProductRepository productRepository,
            CatalogRepository catalogRepository,
            ReviewTaskRepository reviewTaskRepository,
            EcommerceMappingRepository mappingRepository
    ) {
        this.projectRepository = projectRepository;
        this.authService = authService;
        this.productRepository = productRepository;
        this.catalogRepository = catalogRepository;
        this.reviewTaskRepository = reviewTaskRepository;
        this.mappingRepository = mappingRepository;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listProjects(
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "type", required = false) String type,
            @RequestParam(value = "q", required = false) String query
    ) {
        UUID orgId = authService.resolveCurrentOrganizationId();
        List<ProjectEntity> projects = (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status))
                ? projectRepository.findByOrganizationIdAndStatusOrderByUpdatedAtDesc(orgId, status.toUpperCase())
                : projectRepository.findByOrganizationIdOrderByUpdatedAtDesc(orgId);

        if (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type)) {
            projects = projects.stream()
                    .filter(p -> type.equalsIgnoreCase(p.getType()))
                    .toList();
        }

        if (query != null && !query.isBlank()) {
            String lowerQ = query.toLowerCase();
            projects = projects.stream()
                    .filter(p -> p.getName().toLowerCase().contains(lowerQ)
                            || (p.getDescription() != null && p.getDescription().toLowerCase().contains(lowerQ))
                            || (p.getIndustry() != null && p.getIndustry().toLowerCase().contains(lowerQ)))
                    .toList();
        }

        List<Map<String, Object>> result = projects.stream().map(this::toProjectResponse).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{projectId}")
    public ResponseEntity<Map<String, Object>> getProject(@PathVariable("projectId") UUID projectId) {
        ProjectEntity project = authService.verifyProjectAccess(projectId);
        return ResponseEntity.ok(toProjectResponse(project));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<Map<String, Object>> createProject(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        if (name == null || name.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Project name is required"));
        }

        UUID orgId = authService.resolveCurrentOrganizationId();
        ProjectEntity project = new ProjectEntity(
                orgId,
                null,
                name.trim(),
                body.getOrDefault("description", ""),
                body.getOrDefault("type", "e-commerce"),
                body.getOrDefault("industry", "General Goods"),
                body.getOrDefault("icon", "FolderKanban"),
                body.getOrDefault("color", "from-blue-600 to-indigo-600")
        );

        ProjectEntity saved = projectRepository.save(project);
        initializeDefaultMappingsForProject(saved.getId());
        return ResponseEntity.ok(toProjectResponse(saved));
    }

    @PutMapping("/{projectId}")
    public ResponseEntity<Map<String, Object>> updateProject(
            @PathVariable("projectId") UUID projectId,
            @RequestBody Map<String, String> body
    ) {
        ProjectEntity project = authService.verifyProjectAccess(projectId);
        if (body.containsKey("name") && !body.get("name").isBlank()) {
            project.setName(body.get("name").trim());
        }
        if (body.containsKey("description")) {
            project.setDescription(body.get("description"));
        }
        if (body.containsKey("type")) {
            project.setType(body.get("type"));
        }
        if (body.containsKey("industry")) {
            project.setIndustry(body.get("industry"));
        }
        if (body.containsKey("status")) {
            project.setStatus(body.get("status").toUpperCase());
        }
        project.setUpdatedAt(ZonedDateTime.now());
        ProjectEntity saved = projectRepository.save(project);
        return ResponseEntity.ok(toProjectResponse(saved));
    }

    @PostMapping("/{projectId}/open")
    public ResponseEntity<Map<String, Object>> markProjectOpened(@PathVariable("projectId") UUID projectId) {
        ProjectEntity project = authService.verifyProjectAccess(projectId);
        project.setLastOpenedAt(ZonedDateTime.now());
        return ResponseEntity.ok(toProjectResponse(projectRepository.save(project)));
    }

    @PostMapping("/{projectId}/archive")
    public ResponseEntity<Map<String, Object>> toggleArchiveProject(@PathVariable("projectId") UUID projectId) {
        ProjectEntity project = authService.verifyProjectAccess(projectId);
        project.setStatus("ARCHIVED".equalsIgnoreCase(project.getStatus()) ? "ACTIVE" : "ARCHIVED");
        project.setUpdatedAt(ZonedDateTime.now());
        return ResponseEntity.ok(toProjectResponse(projectRepository.save(project)));
    }

    @PostMapping("/{projectId}/duplicate")
    @Transactional
    public ResponseEntity<Map<String, Object>> duplicateProject(@PathVariable("projectId") UUID projectId) {
        ProjectEntity source = authService.verifyProjectAccess(projectId);
        ProjectEntity copy = new ProjectEntity(
                source.getOrganizationId(),
                source.getOwnerId(),
                source.getName() + " (Copy)",
                source.getDescription(),
                source.getType(),
                source.getIndustry(),
                source.getIcon(),
                source.getColor()
        );
        ProjectEntity savedCopy = projectRepository.save(copy);

        // Clone project-specific ecommerce mappings cleanly
        List<EcommerceMappingEntity> sourceMappings = mappingRepository.findByProjectId(source.getId());
        if (sourceMappings.isEmpty()) {
            initializeDefaultMappingsForProject(savedCopy.getId());
        } else {
            List<EcommerceMappingEntity> clonedMappings = sourceMappings.stream()
                    .map(m -> new EcommerceMappingEntity(
                            savedCopy.getId(),
                            m.getChannel(),
                            m.getCanonicalField(),
                            m.getTargetField(),
                            m.getTargetType(),
                            m.getTransformationRule(),
                            m.getCustomFormula(),
                            m.getIsMandatory(),
                            m.getStatus()
                    ))
                    .toList();
            mappingRepository.saveAll(clonedMappings);
        }

        return ResponseEntity.ok(toProjectResponse(savedCopy));
    }

    @DeleteMapping("/{projectId}")
    @Transactional
    public ResponseEntity<Map<String, String>> deleteProject(@PathVariable("projectId") UUID projectId) {
        ProjectEntity project = authService.verifyProjectAccess(projectId);
        projectRepository.delete(project);
        return ResponseEntity.ok(Map.of("status", "DELETED", "projectId", projectId.toString()));
    }

    private void initializeDefaultMappingsForProject(UUID projectId) {
        List<EcommerceMappingEntity> defaults = List.of(
                new EcommerceMappingEntity(projectId, "Amazon", "sku", "item_sku", "String", "DIRECT", null, true, "MAPPED"),
                new EcommerceMappingEntity(projectId, "Amazon", "title", "item_name", "String (Max 200 chars)", "DIRECT", null, true, "MAPPED"),
                new EcommerceMappingEntity(projectId, "Amazon", "price", "standard_price", "Decimal USD", "MARGIN_PLUS_18", null, true, "CUSTOM_RULE"),
                new EcommerceMappingEntity(projectId, "Shopify", "title", "title", "String", "DIRECT", null, true, "MAPPED"),
                new EcommerceMappingEntity(projectId, "Shopify", "price", "variants.price", "Decimal", "MARGIN_MINUS_10", null, true, "CUSTOM_RULE")
        );
        mappingRepository.saveAll(defaults);
    }

    private Map<String, Object> toProjectResponse(ProjectEntity p) {
        long totalProducts = productRepository.countByProjectId(p.getId());
        long pendingReviews = reviewTaskRepository.countByProjectIdAndStatus(p.getId(), "PENDING");
        long acceptedProducts = reviewTaskRepository.countByProjectIdAndStatusIn(p.getId(), List.of("APPROVED", "EDITED"));
        long rejectedProducts = reviewTaskRepository.countByProjectIdAndStatus(p.getId(), "REJECTED");
        long catalogsCount = catalogRepository.countByProjectId(p.getId());

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalProducts", totalProducts);
        metrics.put("pendingReviews", pendingReviews);
        metrics.put("acceptedProducts", acceptedProducts);
        metrics.put("rejectedProducts", rejectedProducts);
        metrics.put("catalogsCount", catalogsCount);
        metrics.put("accuracyRate", totalProducts > 0
                ? Math.round(((double) Math.max(0, totalProducts - pendingReviews) / totalProducts) * 1000.0) / 10.0
                : 100.0);

        Map<String, Object> dto = new HashMap<>();
        dto.put("id", p.getId().toString());
        dto.put("name", p.getName());
        dto.put("description", p.getDescription());
        dto.put("type", p.getType());
        dto.put("industry", p.getIndustry());
        dto.put("icon", p.getIcon());
        dto.put("color", p.getColor());
        dto.put("status", p.getStatus());
        dto.put("createdAt", p.getCreatedAt());
        dto.put("updatedAt", p.getUpdatedAt());
        dto.put("lastOpenedAt", p.getLastOpenedAt());
        dto.put("metrics", metrics);
        return dto;
    }
}
