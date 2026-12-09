package com.selleros.product;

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

    public ProductController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @GetMapping
    public ResponseEntity<List<CanonicalProductEntity>> getProducts(
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "catalogId", required = false) String catalogId) {

        List<CanonicalProductEntity> products = productRepository.findAll();

        if (products.isEmpty()) {
            // Seed initial realistic products for full stack API compatibility
            UUID defaultOrgId = UUID.fromString("00000000-0000-0000-0000-000000000001");

            CanonicalProductEntity p1 = new CanonicalProductEntity(
                    UUID.randomUUID(), defaultOrgId, null, "NW-CLO-001",
                    "NordicWear Ultra-Comfort Organic Cotton T-Shirt",
                    "Clothing & Apparel", "NordicWear", new BigDecimal("34.99"), 97.0, "PASS"
            );
            p1.setDescription("100% GOTS Certified Organic Cotton. Engineered for everyday durability.");

            CanonicalProductEntity p2 = new CanonicalProductEntity(
                    UUID.randomUUID(), defaultOrgId, null, "APX-ELE-102",
                    "ApexTech Wireless Noise-Canceling Earbuds Pro",
                    "Consumer Electronics", "ApexTech", new BigDecimal("129.99"), 95.0, "PASS"
            );
            p2.setDescription("Active Noise Cancellation up to 35dB. 32-hour battery case.");

            CanonicalProductEntity p3 = new CanonicalProductEntity(
                    UUID.randomUUID(), defaultOrgId, null, "LUM-HOM-205",
                    "LuminaLiving Ergonomic Mesh Executive Desk Chair",
                    "Home & Furniture", "LuminaLiving", new BigDecimal("249.50"), 68.0, "REVIEW_REQUIRED"
            );
            p3.setDescription("High-density lumbar support with 4D adjustable armrests.");

            products = productRepository.saveAll(List.of(p1, p2, p3));
        }

        if (status != null && !status.isEmpty()) {
            products = products.stream()
                    .filter(p -> status.equalsIgnoreCase(p.getValidationStatus()))
                    .toList();
        }

        return ResponseEntity.ok(products);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CanonicalProductEntity> getProductById(@PathVariable("id") UUID id) {
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<CanonicalProductEntity> approveProduct(@PathVariable("id") UUID id) {
        return productRepository.findById(id).map(p -> {
            p.setValidationStatus("PASS");
            p.setOverallConfidence(Math.max(p.getOverallConfidence(), 96.0));
            return ResponseEntity.ok(productRepository.save(p));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/bulk-approve")
    public ResponseEntity<Map<String, Object>> bulkApproveProducts(@RequestBody Map<String, List<UUID>> body) {
        List<UUID> ids = body.get("productIds");
        if (ids != null && !ids.isEmpty()) {
            List<CanonicalProductEntity> products = productRepository.findAllById(ids);
            products.forEach(p -> {
                p.setValidationStatus("PASS");
                p.setOverallConfidence(Math.max(p.getOverallConfidence(), 96.0));
            });
            productRepository.saveAll(products);
            return ResponseEntity.ok(Map.of("approvedCount", products.size(), "status", "SUCCESS"));
        }
        return ResponseEntity.badRequest().body(Map.of("error", "productIds list is required"));
    }
}
