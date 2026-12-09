package com.selleros.review;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "review_tasks")
public class ReviewTaskEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(name = "product_id")
    private UUID productId;

    @Column(name = "field_key", nullable = false)
    private String fieldKey;

    @Column(name = "field_name", nullable = false)
    private String fieldName;

    @Column(name = "original_value")
    private String originalValue;

    @Column(name = "ai_value", nullable = false)
    private String aiValue;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal confidence;

    @Column(name = "confidence_level", nullable = false)
    private String confidenceLevel = "low";

    @Column(nullable = false)
    private String status = "PENDING"; // PENDING, APPROVED, REJECTED, EDITED

    @Column(name = "created_at")
    private ZonedDateTime createdAt = ZonedDateTime.now();

    public ReviewTaskEntity() {}

    public ReviewTaskEntity(UUID organizationId, UUID productId, String fieldKey, String fieldName, String originalValue, String aiValue, BigDecimal confidence, String confidenceLevel) {
        this.organizationId = organizationId;
        this.productId = productId;
        this.fieldKey = fieldKey;
        this.fieldName = fieldName;
        this.originalValue = originalValue;
        this.aiValue = aiValue;
        this.confidence = confidence;
        this.confidenceLevel = confidenceLevel;
        this.status = "PENDING";
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getOrganizationId() { return organizationId; }
    public void setOrganizationId(UUID organizationId) { this.organizationId = organizationId; }

    public UUID getProductId() { return productId; }
    public void setProductId(UUID productId) { this.productId = productId; }

    public String getFieldKey() { return fieldKey; }
    public void setFieldKey(String fieldKey) { this.fieldKey = fieldKey; }

    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }

    public String getOriginalValue() { return originalValue; }
    public void setOriginalValue(String originalValue) { this.originalValue = originalValue; }

    public String getAiValue() { return aiValue; }
    public void setAiValue(String aiValue) { this.aiValue = aiValue; }

    public BigDecimal getConfidence() { return confidence; }
    public void setConfidence(BigDecimal confidence) { this.confidence = confidence; }

    public String getConfidenceLevel() { return confidenceLevel; }
    public void setConfidenceLevel(String confidenceLevel) { this.confidenceLevel = confidenceLevel; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public ZonedDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(ZonedDateTime createdAt) { this.createdAt = createdAt; }
}
