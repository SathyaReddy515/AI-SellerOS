package com.selleros.review;

import jakarta.persistence.*;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "review_history")
public class ReviewHistoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "project_id", nullable = false)
    private UUID projectId;

    @Column(name = "review_task_id", nullable = false)
    private UUID reviewTaskId;

    @Column(name = "product_id")
    private UUID productId;

    private String sku;

    @Column(name = "product_name")
    private String productName;

    @Column(name = "field_key", nullable = false)
    private String fieldKey;

    @Column(name = "field_name", nullable = false)
    private String fieldName;

    @Column(nullable = false)
    private String action; // APPROVED, REJECTED, EDITED, REOPENED

    @Column(name = "previous_value", columnDefinition = "TEXT")
    private String previousValue;

    @Column(name = "resolved_value", columnDefinition = "TEXT", nullable = false)
    private String resolvedValue;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(name = "reviewed_by")
    private String reviewedBy;

    @Column(name = "reviewed_at")
    private ZonedDateTime reviewedAt = ZonedDateTime.now();

    public ReviewHistoryEntity() {}

    public ReviewHistoryEntity(UUID projectId, UUID reviewTaskId, UUID productId, String sku, String productName,
                               String fieldKey, String fieldName, String action, String previousValue,
                               String resolvedValue, String reason, String reviewedBy) {
        this.projectId = projectId;
        this.reviewTaskId = reviewTaskId;
        this.productId = productId;
        this.sku = sku;
        this.productName = productName;
        this.fieldKey = fieldKey;
        this.fieldName = fieldName;
        this.action = action;
        this.previousValue = previousValue;
        this.resolvedValue = resolvedValue;
        this.reason = reason;
        this.reviewedBy = reviewedBy;
        this.reviewedAt = ZonedDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }

    public UUID getReviewTaskId() { return reviewTaskId; }
    public void setReviewTaskId(UUID reviewTaskId) { this.reviewTaskId = reviewTaskId; }

    public UUID getProductId() { return productId; }
    public void setProductId(UUID productId) { this.productId = productId; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getFieldKey() { return fieldKey; }
    public void setFieldKey(String fieldKey) { this.fieldKey = fieldKey; }

    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getPreviousValue() { return previousValue; }
    public void setPreviousValue(String previousValue) { this.previousValue = previousValue; }

    public String getResolvedValue() { return resolvedValue; }
    public void setResolvedValue(String resolvedValue) { this.resolvedValue = resolvedValue; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(String reviewedBy) { this.reviewedBy = reviewedBy; }

    public ZonedDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(ZonedDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
}
