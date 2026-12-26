package com.selleros.product;

import com.selleros.project.ProjectAuthorizationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductRepository productRepository;
    private final ProjectAuthorizationService authService;

    public ProductController(ProductRepository productRepository, ProjectAuthorizationService authService) {
        this.productRepository = productRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<CanonicalProductEntity>> getProducts(
            @RequestParam(value = "projectId", required = false) UUID projectId,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "catalogId", required = false) UUID catalogId) {

        List<CanonicalProductEntity> products;
        if (projectId != null) {
            authService.verifyProjectAccess(projectId);
            products = productRepository.findByProjectId(projectId);
        } else {
            UUID orgId = authService.resolveCurrentOrganizationId();
            products = productRepository.findByOrganizationId(orgId);
        }

        if (catalogId != null) {
            products = products.stream()
                    .filter(p -> catalogId.equals(p.getCatalogId()))
                    .toList();
        }

        if (status != null && !status.isEmpty()) {
            products = products.stream()
                    .filter(p -> status.equalsIgnoreCase(p.getValidationStatus()))
                    .toList();
        }

        return ResponseEntity.ok(products);
    }

    @PostMapping
    public ResponseEntity<CanonicalProductEntity> createProduct(
            @RequestParam(value = "projectId") UUID projectId,
            @RequestBody Map<String, Object> body) {
        var project = authService.verifyProjectAccess(projectId);
        CanonicalProductEntity product = new CanonicalProductEntity(
                null,
                project.getOrganizationId(),
                body.get("catalogId") != null ? UUID.fromString((String) body.get("catalogId")) : null,
                (String) body.getOrDefault("sku", "SKU-" + System.currentTimeMillis()),
                (String) body.getOrDefault("title", "Untitled Product"),
                (String) body.getOrDefault("category", "General"),
                (String) body.getOrDefault("brand", "Generic"),
                new BigDecimal(String.valueOf(body.getOrDefault("price", "0.00"))),
                Double.parseDouble(String.valueOf(body.getOrDefault("overallConfidence", "95.0"))),
                (String) body.getOrDefault("validationStatus", "PASS")
        );
        product.setProjectId(projectId);
        product.setDescription((String) body.get("description"));
        return ResponseEntity.ok(productRepository.save(product));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CanonicalProductEntity> getProductById(
            @PathVariable("id") UUID id,
            @RequestParam(value = "projectId", required = false) UUID projectId) {
        if (projectId != null) {
            authService.verifyProjectAccess(projectId);
            return productRepository.findByIdAndProjectId(id, projectId)
                    .map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.notFound().build());
        }
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<CanonicalProductEntity> approveProduct(
            @PathVariable("id") UUID id,
            @RequestParam(value = "projectId", required = false) UUID projectId) {
        var found = projectId != null
                ? productRepository.findByIdAndProjectId(id, projectId)
                : productRepository.findById(id);
        return found.map(p -> {
            if (p.getProjectId() != null) authService.verifyProjectAccess(p.getProjectId());
            p.setValidationStatus("PASS");
            p.setOverallConfidence(Math.max(p.getOverallConfidence(), 96.0));
            return ResponseEntity.ok(productRepository.save(p));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/bulk-approve")
    public ResponseEntity<Map<String, Object>> bulkApproveProducts(
            @RequestParam(value = "projectId", required = false) UUID projectId,
            @RequestBody Map<String, List<UUID>> body) {
        List<UUID> ids = body.get("productIds");
        if (ids != null && !ids.isEmpty()) {
            if (projectId != null) authService.verifyProjectAccess(projectId);
            List<CanonicalProductEntity> products = productRepository.findAllById(ids).stream()
                    .filter(p -> projectId == null || projectId.equals(p.getProjectId()))
                    .toList();
            products.forEach(p -> {
                p.setValidationStatus("PASS");
                p.setOverallConfidence(Math.max(p.getOverallConfidence(), 96.0));
            });
            productRepository.saveAll(products);
            return ResponseEntity.ok(Map.of("approvedCount", products.size(), "status", "SUCCESS"));
        }
        return ResponseEntity.badRequest().body(Map.of("error", "productIds list is required"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteProduct(
            @PathVariable("id") UUID id,
            @RequestParam(value = "projectId", required = false) UUID projectId) {
        var found = projectId != null
                ? productRepository.findByIdAndProjectId(id, projectId)
                : productRepository.findById(id);
        return found.map(p -> {
            if (p.getProjectId() != null) authService.verifyProjectAccess(p.getProjectId());
            productRepository.delete(p);
            return ResponseEntity.ok(Map.of("status", "DELETED", "id", id.toString()));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
