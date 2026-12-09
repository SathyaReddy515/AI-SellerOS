package com.selleros.review;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reviews")
public class ReviewController {

    private final ReviewTaskRepository reviewTaskRepository;

    public ReviewController(ReviewTaskRepository reviewTaskRepository) {
        this.reviewTaskRepository = reviewTaskRepository;
    }

    @GetMapping
    public ResponseEntity<List<ReviewTaskEntity>> getReviewQueue(
            @RequestParam(value = "status", required = false, defaultValue = "PENDING") String status) {

        List<ReviewTaskEntity> tasks = reviewTaskRepository.findByStatus(status);
        if (tasks.isEmpty()) {
            // Seed initial HITL review tasks if database is clean
            UUID defaultOrgId = UUID.fromString("00000000-0000-0000-0000-000000000001");
            ReviewTaskEntity t1 = new ReviewTaskEntity(
                    defaultOrgId, UUID.randomUUID(), "material", "Material Composition",
                    "Cotton Blend", "100% GOTS Certified Organic Cotton", new BigDecimal("64.0"), "low"
            );
            ReviewTaskEntity t2 = new ReviewTaskEntity(
                    defaultOrgId, UUID.randomUUID(), "country_of_origin", "Country of Origin",
                    "Imported", "Vietnam (ISO 3166-2: VN)", new BigDecimal("68.5"), "low"
            );
            ReviewTaskEntity t3 = new ReviewTaskEntity(
                    defaultOrgId, UUID.randomUUID(), "waterproof_rating", "Waterproof Rating",
                    "Water Resistant", "10,000mm Hydrostatic Head (ISO 811)", new BigDecimal("72.0"), "medium"
            );
            tasks = reviewTaskRepository.saveAll(List.of(t1, t2, t3));
        }

        return ResponseEntity.ok(tasks);
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<ReviewTaskEntity> approveReviewTask(@PathVariable("id") UUID id) {
        return reviewTaskRepository.findById(id).map(task -> {
            task.setStatus("APPROVED");
            return ResponseEntity.ok(reviewTaskRepository.save(task));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<ReviewTaskEntity> rejectReviewTask(
            @PathVariable("id") UUID id,
            @RequestBody(required = false) Map<String, String> body) {
        return reviewTaskRepository.findById(id).map(task -> {
            task.setStatus("REJECTED");
            if (body != null && body.containsKey("overrideValue")) {
                task.setAiValue(body.get("overrideValue"));
                task.setStatus("EDITED");
            }
            return ResponseEntity.ok(reviewTaskRepository.save(task));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
