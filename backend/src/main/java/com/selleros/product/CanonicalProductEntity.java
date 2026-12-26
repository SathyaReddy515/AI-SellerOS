package com.selleros.product;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "products")
public class CanonicalProductEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(name = "project_id")
    private UUID projectId;

    @Column(name = "catalog_id")
    private UUID catalogId;

    @Column(nullable = false)
    private String sku;

    @Column(nullable = false, length = 500)
    private String title;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private String brand;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(length = 10)
    private String currency = "USD";

    private Integer stock = 100;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "overall_confidence", nullable = false)
    private Double overallConfidence = 96.0;

    @Column(name = "validation_status", nullable = false)
    private String validationStatus = "PASS"; // PASS, WARNING, REVIEW_REQUIRED

    @Column(name = "created_at")
    private ZonedDateTime createdAt = ZonedDateTime.now();

    public CanonicalProductEntity() {}

    public CanonicalProductEntity(UUID id, UUID organizationId, UUID catalogId, String sku, String title, String category, String brand, BigDecimal price, Double overallConfidence, String validationStatus) {
        this.id = id;
        this.organizationId = organizationId;
        this.catalogId = catalogId;
        this.sku = sku;
        this.title = title;
        this.category = category;
        this.brand = brand;
        this.price = price;
        this.overallConfidence = overallConfidence;
        this.validationStatus = validationStatus;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getOrganizationId() { return organizationId; }
    public void setOrganizationId(UUID organizationId) { this.organizationId = organizationId; }

    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }

    public UUID getCatalogId() { return catalogId; }
    public void setCatalogId(UUID catalogId) { this.catalogId = catalogId; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Double getOverallConfidence() { return overallConfidence; }
    public void setOverallConfidence(Double overallConfidence) { this.overallConfidence = overallConfidence; }

    public String getValidationStatus() { return validationStatus; }
    public void setValidationStatus(String validationStatus) { this.validationStatus = validationStatus; }

    public ZonedDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(ZonedDateTime createdAt) { this.createdAt = createdAt; }
}
