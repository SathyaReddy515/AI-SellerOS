package com.selleros.catalog;

import jakarta.persistence.*;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "catalogs")
public class CatalogEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(name = "project_id")
    private UUID projectId;

    @Column(nullable = false)
    private String name;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "file_type", nullable = false)
    private String fileType;

    @Column(name = "total_products")
    private Integer totalProducts = 0;

    @Column(name = "processed_products")
    private Integer processedProducts = 0;

    @Column(nullable = false)
    private String status = "COMPLETED";

    @Column(name = "health_score")
    private Integer healthScore = 95;

    @Column(nullable = false)
    private String marketplace = "Amazon";

    @Column(name = "created_at")
    private ZonedDateTime createdAt = ZonedDateTime.now();

    public CatalogEntity() {}

    public CatalogEntity(UUID organizationId, String name, String fileName, String fileType, Integer totalProducts, String marketplace) {
        this.organizationId = organizationId;
        this.name = name;
        this.fileName = fileName;
        this.fileType = fileType;
        this.totalProducts = totalProducts;
        this.processedProducts = totalProducts;
        this.marketplace = marketplace;
        this.status = "COMPLETED";
        this.healthScore = 95;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getOrganizationId() { return organizationId; }
    public void setOrganizationId(UUID organizationId) { this.organizationId = organizationId; }

    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getFileType() { return fileType; }
    public void setFileType(String fileType) { this.fileType = fileType; }

    public Integer getTotalProducts() { return totalProducts; }
    public void setTotalProducts(Integer totalProducts) { this.totalProducts = totalProducts; }

    public Integer getProcessedProducts() { return processedProducts; }
    public void setProcessedProducts(Integer processedProducts) { this.processedProducts = processedProducts; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getHealthScore() { return healthScore; }
    public void setHealthScore(Integer healthScore) { this.healthScore = healthScore; }

    public String getMarketplace() { return marketplace; }
    public void setMarketplace(String marketplace) { this.marketplace = marketplace; }

    public ZonedDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(ZonedDateTime createdAt) { this.createdAt = createdAt; }
}
