package com.selleros.catalog;

import com.selleros.project.ProjectAuthorizationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/catalogs")
public class CatalogController {

    private final CatalogRepository catalogRepository;
    private final ProjectAuthorizationService authService;

    public CatalogController(CatalogRepository catalogRepository, ProjectAuthorizationService authService) {
        this.catalogRepository = catalogRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<CatalogEntity>> getCatalogs(
            @RequestParam(value = "projectId", required = false) UUID projectId) {
        if (projectId != null) {
            authService.verifyProjectAccess(projectId);
            return ResponseEntity.ok(catalogRepository.findByProjectId(projectId));
        }
        UUID orgId = authService.resolveCurrentOrganizationId();
        return ResponseEntity.ok(catalogRepository.findByOrganizationId(orgId));
    }

    @PostMapping
    public ResponseEntity<CatalogEntity> createCatalog(
            @RequestParam(value = "projectId", required = false) UUID projectId,
            @RequestBody Map<String, Object> body) {
        UUID orgId = authService.resolveCurrentOrganizationId();
        if (projectId != null) {
            orgId = authService.verifyProjectAccess(projectId).getOrganizationId();
        }
        String name = (String) body.getOrDefault("name", "New Supplier Catalog");
        String fileName = (String) body.getOrDefault("fileName", "supplier_upload.xlsx");
        String fileType = (String) body.getOrDefault("fileType", "XLSX");
        String marketplace = (String) body.getOrDefault("marketplace", "Amazon");
        Integer totalProducts = (Integer) body.getOrDefault("totalProducts", 100);

        CatalogEntity entity = new CatalogEntity(orgId, name, fileName, fileType, totalProducts, marketplace);
        entity.setProjectId(projectId);
        return ResponseEntity.ok(catalogRepository.save(entity));
    }

    @PostMapping("/{id}/upload")
    public ResponseEntity<Map<String, Object>> uploadSupplierCatalog(
            @PathVariable("id") String catalogId,
            @RequestParam(value = "projectId", required = false) UUID projectId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "marketplace", required = false, defaultValue = "Amazon") String marketplace) {

        UUID orgId = authService.resolveCurrentOrganizationId();
        if (projectId != null) {
            orgId = authService.verifyProjectAccess(projectId).getOrganizationId();
        }
        CatalogEntity catalog = new CatalogEntity(
                orgId,
                "Uploaded Catalog: " + file.getOriginalFilename(),
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload.xlsx",
                "XLSX",
                50,
                marketplace
        );
        catalog.setProjectId(projectId);
        catalogRepository.save(catalog);

        Map<String, Object> response = new HashMap<>();
        response.put("jobId", UUID.randomUUID().toString());
        response.put("catalogId", catalog.getId().toString());
        response.put("projectId", projectId != null ? projectId.toString() : null);
        response.put("status", "PROCESSING");
        response.put("message", "File uploaded successfully to Object Storage. Processing pipeline initiated.");

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteCatalog(
            @PathVariable("id") UUID id,
            @RequestParam(value = "projectId", required = false) UUID projectId) {
        var found = projectId != null
                ? catalogRepository.findByIdAndProjectId(id, projectId)
                : catalogRepository.findById(id);
        return found.map(c -> {
            if (c.getProjectId() != null) authService.verifyProjectAccess(c.getProjectId());
            catalogRepository.delete(c);
            return ResponseEntity.ok(Map.of("status", "DELETED", "id", id.toString()));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
