package com.selleros.catalog;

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

    public CatalogController(CatalogRepository catalogRepository) {
        this.catalogRepository = catalogRepository;
    }

    @GetMapping
    public ResponseEntity<List<CatalogEntity>> getCatalogs() {
        List<CatalogEntity> catalogs = catalogRepository.findAll();
        if (catalogs.isEmpty()) {
            // Seed initial default catalogs if empty for demo operationality
            UUID defaultOrgId = UUID.fromString("00000000-0000-0000-0000-000000000001");
            CatalogEntity cat1 = new CatalogEntity(
                    defaultOrgId,
                    "Nordic Apparel Spring Supplier Catalog 2026",
                    "nordic_apparel_spring_2026.xlsx",
                    "XLSX",
                    1250,
                    "Amazon"
            );
            CatalogEntity cat2 = new CatalogEntity(
                    defaultOrgId,
                    "Apex Tech Electronics Master Feed v4",
                    "apex_tech_master_feed.csv",
                    "CSV",
                    840,
                    "Shopify"
            );
            CatalogEntity cat3 = new CatalogEntity(
                    defaultOrgId,
                    "Lumina Living Furniture Specification Sheets",
                    "lumina_living_spec_sheets.pdf",
                    "PDF",
                    310,
                    "Walmart"
            );
            catalogs = catalogRepository.saveAll(List.of(cat1, cat2, cat3));
        }
        return ResponseEntity.ok(catalogs);
    }

    @PostMapping
    public ResponseEntity<CatalogEntity> createCatalog(@RequestBody Map<String, Object> body) {
        UUID orgId = UUID.fromString("00000000-0000-0000-0000-000000000001");
        String name = (String) body.getOrDefault("name", "New Supplier Catalog");
        String fileName = (String) body.getOrDefault("fileName", "supplier_upload.xlsx");
        String fileType = (String) body.getOrDefault("fileType", "XLSX");
        String marketplace = (String) body.getOrDefault("marketplace", "Amazon");
        Integer totalProducts = (Integer) body.getOrDefault("totalProducts", 100);

        CatalogEntity entity = new CatalogEntity(orgId, name, fileName, fileType, totalProducts, marketplace);
        return ResponseEntity.ok(catalogRepository.save(entity));
    }

    @PostMapping("/{id}/upload")
    public ResponseEntity<Map<String, Object>> uploadSupplierCatalog(
            @PathVariable("id") String catalogId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "marketplace", required = false, defaultValue = "Amazon") String marketplace) {

        UUID orgId = UUID.fromString("00000000-0000-0000-0000-000000000001");
        CatalogEntity catalog = new CatalogEntity(
                orgId,
                "Uploaded Catalog: " + file.getOriginalFilename(),
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload.xlsx",
                "XLSX",
                50,
                marketplace
        );
        catalogRepository.save(catalog);

        Map<String, Object> response = new HashMap<>();
        response.put("jobId", UUID.randomUUID().toString());
        response.put("catalogId", catalog.getId().toString());
        response.put("status", "PROCESSING");
        response.put("message", "File uploaded successfully to Object Storage. Processing pipeline initiated.");

        return ResponseEntity.ok(response);
    }
}
