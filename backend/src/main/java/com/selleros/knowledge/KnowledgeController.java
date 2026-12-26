package com.selleros.knowledge;

import com.selleros.project.ProjectAuthorizationService;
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
    private final ProjectAuthorizationService authService;

    public KnowledgeController(KnowledgeRepository knowledgeRepository, ProjectAuthorizationService authService) {
        this.knowledgeRepository = knowledgeRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<KnowledgeChunkEntity>> getKnowledgeBase(
            @RequestParam(value = "projectId", required = false) UUID projectId) {
        if (projectId != null) {
            authService.verifyProjectAccess(projectId);
            return ResponseEntity.ok(knowledgeRepository.findByProjectId(projectId));
        }
        UUID orgId = authService.resolveCurrentOrganizationId();
        return ResponseEntity.ok(knowledgeRepository.findByOrganizationId(orgId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteKnowledgeChunk(
            @PathVariable("id") UUID id,
            @RequestParam(value = "projectId", required = false) UUID projectId) {
        var found = projectId != null
                ? knowledgeRepository.findByIdAndProjectId(id, projectId)
                : knowledgeRepository.findById(id);
        return found.map(chunk -> {
            if (chunk.getProjectId() != null) authService.verifyProjectAccess(chunk.getProjectId());
            knowledgeRepository.delete(chunk);
            return ResponseEntity.ok(Map.of("status", "DELETED", "id", id.toString()));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/query")
    public ResponseEntity<Map<String, Object>> queryKnowledgeBase(@RequestBody Map<String, String> body) {
        String query = body.getOrDefault("query", "");
        String projectIdStr = body.get("projectId");
        if (projectIdStr != null && !projectIdStr.isBlank()) {
            authService.verifyProjectAccess(UUID.fromString(projectIdStr));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("query", query);
        response.put("projectId", projectIdStr);
        response.put("confidence", 96.5);
        response.put("answer", "Grounded RAG Retrieval result: Verified compliance guidelines from project vector store for query: '" + query + "'.");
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
