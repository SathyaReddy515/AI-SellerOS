package com.selleros.review;

import com.selleros.product.CanonicalProductEntity;
import com.selleros.product.ProductRepository;
import com.selleros.project.ProjectAuthorizationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.ZonedDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reviews")
public class ReviewController {

    private final ReviewTaskRepository reviewTaskRepository;
    private final ReviewHistoryRepository reviewHistoryRepository;
    private final ProductRepository productRepository;
    private final ProjectAuthorizationService authService;

    public ReviewController(
            ReviewTaskRepository reviewTaskRepository,
            ReviewHistoryRepository reviewHistoryRepository,
            ProductRepository productRepository,
            ProjectAuthorizationService authService
    ) {
        this.reviewTaskRepository = reviewTaskRepository;
        this.reviewHistoryRepository = reviewHistoryRepository;
        this.productRepository = productRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<List<ReviewTaskEntity>> getReviewQueue(
            @RequestParam(value = "projectId", required = false) UUID projectId,
            @RequestParam(value = "status", required = false, defaultValue = "PENDING") String status) {

        if (projectId != null) {
            authService.verifyProjectAccess(projectId);
            if ("ACCEPTED".equalsIgnoreCase(status)) {
                return ResponseEntity.ok(reviewTaskRepository.findByProjectIdAndStatusIn(projectId, List.of("APPROVED", "EDITED")));
            }
            return ResponseEntity.ok(reviewTaskRepository.findByProjectIdAndStatus(projectId, status.toUpperCase()));
        }

        return ResponseEntity.ok(reviewTaskRepository.findByStatus(status.toUpperCase()));
    }

    @GetMapping("/history")
    public ResponseEntity<List<ReviewHistoryEntity>> getReviewHistory(
            @RequestParam("projectId") UUID projectId) {
        authService.verifyProjectAccess(projectId);
        return ResponseEntity.ok(reviewHistoryRepository.findByProjectIdOrderByReviewedAtDesc(projectId));
    }

    @PostMapping("/{id}/approve")
    @Transactional
    public ResponseEntity<?> approveReviewTask(
            @PathVariable("id") UUID id,
            @RequestParam(value = "projectId", required = false) UUID projectId,
            @RequestBody(required = false) Map<String, String> body) {

        Optional<ReviewTaskEntity> found = projectId != null
                ? reviewTaskRepository.findByIdAndProjectId(id, projectId)
                : reviewTaskRepository.findById(id);

        if (found.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        ReviewTaskEntity task = found.get();
        if (task.getProjectId() != null) {
            authService.verifyProjectAccess(task.getProjectId());
        }

        // Prevent duplicate approve/reject operations on already resolved tasks
        if (!"PENDING".equalsIgnoreCase(task.getStatus())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Review task has already been resolved with status: " + task.getStatus()));
        }

        String actor = authService.resolveCurrentActorEmail();
        String overrideVal = body != null ? body.get("overrideValue") : null;
        if (overrideVal != null && !overrideVal.isBlank()) {
            task.setAiValue(overrideVal.trim());
            task.setStatus("EDITED");
        } else {
            task.setStatus("APPROVED");
        }
        task.setReviewedBy(actor);
        task.setReviewedAt(ZonedDateTime.now());
        task.setDecisionReason(overrideVal != null ? "Manually overridden & approved" : "Approved AI suggested value");
        ReviewTaskEntity savedTask = reviewTaskRepository.save(task);

        // Update underlying canonical product status in DB atomically
        String sku = "";
        String productName = "";
        if (task.getProductId() != null) {
            Optional<CanonicalProductEntity> prodOpt = productRepository.findById(task.getProductId());
            if (prodOpt.isPresent()) {
                CanonicalProductEntity prod = prodOpt.get();
                sku = prod.getSku();
                productName = prod.getTitle();
                prod.setValidationStatus("PASS");
                prod.setOverallConfidence(Math.max(prod.getOverallConfidence(), 96.0));
                productRepository.save(prod);
            }
        }

        if (task.getProjectId() != null) {
            reviewHistoryRepository.save(new ReviewHistoryEntity(
                    task.getProjectId(),
                    task.getId(),
                    task.getProductId(),
                    sku,
                    productName,
                    task.getFieldKey(),
                    task.getFieldName(),
                    task.getStatus(),
                    task.getOriginalValue(),
                    task.getAiValue(),
                    task.getDecisionReason(),
                    actor
            ));
        }

        return ResponseEntity.ok(savedTask);
    }

    @PostMapping("/{id}/reject")
    @Transactional
    public ResponseEntity<?> rejectReviewTask(
            @PathVariable("id") UUID id,
            @RequestParam(value = "projectId", required = false) UUID projectId,
            @RequestBody(required = false) Map<String, String> body) {

        Optional<ReviewTaskEntity> found = projectId != null
                ? reviewTaskRepository.findByIdAndProjectId(id, projectId)
                : reviewTaskRepository.findById(id);

        if (found.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        ReviewTaskEntity task = found.get();
        if (task.getProjectId() != null) {
            authService.verifyProjectAccess(task.getProjectId());
        }

        // Prevent duplicate approve/reject operations
        if (!"PENDING".equalsIgnoreCase(task.getStatus())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Review task has already been resolved with status: " + task.getStatus()));
        }

        String actor = authService.resolveCurrentActorEmail();
        String reason = body != null ? body.getOrDefault("reason", "Rejected AI suggestion; retained original supplier specification.") : "Rejected AI suggestion";

        task.setStatus("REJECTED");
        task.setDecisionReason(reason);
        task.setReviewedBy(actor);
        task.setReviewedAt(ZonedDateTime.now());
        ReviewTaskEntity savedTask = reviewTaskRepository.save(task);

        String sku = "";
        String productName = "";
        if (task.getProductId() != null) {
            Optional<CanonicalProductEntity> prodOpt = productRepository.findById(task.getProductId());
            if (prodOpt.isPresent()) {
                CanonicalProductEntity prod = prodOpt.get();
                sku = prod.getSku();
                productName = prod.getTitle();
                prod.setValidationStatus("WARNING");
                productRepository.save(prod);
            }
        }

        if (task.getProjectId() != null) {
            reviewHistoryRepository.save(new ReviewHistoryEntity(
                    task.getProjectId(),
                    task.getId(),
                    task.getProductId(),
                    sku,
                    productName,
                    task.getFieldKey(),
                    task.getFieldName(),
                    "REJECTED",
                    task.getOriginalValue(),
                    task.getOriginalValue() != null ? task.getOriginalValue() : "Rejected",
                    reason,
                    actor
            ));
        }

        return ResponseEntity.ok(savedTask);
    }

    @PostMapping("/{id}/reopen")
    @Transactional
    public ResponseEntity<?> reopenReviewTask(
            @PathVariable("id") UUID id,
            @RequestParam(value = "projectId", required = false) UUID projectId) {

        Optional<ReviewTaskEntity> found = projectId != null
                ? reviewTaskRepository.findByIdAndProjectId(id, projectId)
                : reviewTaskRepository.findById(id);

        if (found.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        ReviewTaskEntity task = found.get();
        if (task.getProjectId() != null) {
            authService.verifyProjectAccess(task.getProjectId());
        }

        String actor = authService.resolveCurrentActorEmail();
        task.setStatus("PENDING");
        task.setReviewedBy(null);
        task.setReviewedAt(null);
        ReviewTaskEntity savedTask = reviewTaskRepository.save(task);

        if (task.getProjectId() != null) {
            reviewHistoryRepository.save(new ReviewHistoryEntity(
                    task.getProjectId(),
                    task.getId(),
                    task.getProductId(),
                    "",
                    "",
                    task.getFieldKey(),
                    task.getFieldName(),
                    "REOPENED",
                    task.getOriginalValue(),
                    task.getAiValue(),
                    "Reopened to pending AI review queue",
                    actor
            ));
        }

        return ResponseEntity.ok(savedTask);
    }
}
