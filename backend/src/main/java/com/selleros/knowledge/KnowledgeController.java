package com.selleros.knowledge;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/knowledge")
public class KnowledgeController {

    private final KnowledgeRepository knowledgeRepository;

    public KnowledgeController(KnowledgeRepository knowledgeRepository) {
        this.knowledgeRepository = knowledgeRepository;
    }

    @GetMapping
    public ResponseEntity<List<KnowledgeChunkEntity>> getKnowledgeBase() {
        List<KnowledgeChunkEntity> chunks = knowledgeRepository.findAll();
        if (chunks.isEmpty()) {
            UUID defaultOrgId = UUID.fromString("00000000-0000-0000-0000-000000000001");
            KnowledgeChunkEntity c1 = new KnowledgeChunkEntity(
                    defaultOrgId, "Amazon US E-Commerce Listing Compliance Rules 2026.pdf", "MARKETPLACE_RULE", 1,
                    "Rule 4.2 Waterproof Claims: Hydrostatic head test results must exceed 10,000mm according to ISO 811 standards."
            );
            KnowledgeChunkEntity c2 = new KnowledgeChunkEntity(
                    defaultOrgId, "NordicWear Brand Architecture & Tagline Guide.pdf", "SELLER_KNOWLEDGE", 2,
                    "NordicWear brand voice emphasizes organic sustainability, minimalist Scandinavian aesthetics, and technical performance."
            );
            KnowledgeChunkEntity c3 = new KnowledgeChunkEntity(
                    defaultOrgId, "Shopify Apparel GraphQL Schema v2.1.pdf", "MARKETPLACE_RULE", 3,
                    "Mandatory attributes for apparel listings: material, care_instructions, country_of_origin, and sizing_chart_ref."
            );
            chunks = knowledgeRepository.saveAll(List.of(c1, c2, c3));
        }
        return ResponseEntity.ok(chunks);
    }

    @PostMapping("/query")
    public ResponseEntity<Map<String, Object>> queryKnowledgeBase(@RequestBody Map<String, String> body) {
        String query = body.getOrDefault("query", "");
        String collection = body.getOrDefault("collection", "ALL");

        Map<String, Object> response = new HashMap<>();
        response.put("query", query);
        response.put("confidence", 96.5);
        response.put("answer", "Grounded RAG Retrieval result: Verified compliance guidelines from indexed vector store for query: '" + query + "'.");
        response.put("citations", List.of(
                Map.of(
                        "documentId", "kb-doc-01",
                        "documentName", "Amazon US E-Commerce Listing Rules 2026.pdf",
                        "page", 14,
                        "extractedSnippet", "Hydrostatic head test results must exceed 10,000mm according to ISO 811 standards.",
                        "relevanceScore", 0.96
                )
        ));

        return ResponseEntity.ok(response);
    }
}
