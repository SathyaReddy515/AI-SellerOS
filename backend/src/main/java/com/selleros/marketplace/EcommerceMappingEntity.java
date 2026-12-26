package com.selleros.marketplace;

import jakarta.persistence.*;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "ecommerce_mappings")
public class EcommerceMappingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "project_id", nullable = false)
    private UUID projectId;

    @Column(nullable = false)
    private String channel; // Amazon, Shopify, Walmart, eBay

    @Column(name = "canonical_field", nullable = false)
    private String canonicalField;

    @Column(name = "target_field", nullable = false)
    private String targetField;

    @Column(name = "target_type", nullable = false)
    private String targetType;

    @Column(name = "transformation_rule", nullable = false)
    private String transformationRule = "DIRECT";

    @Column(name = "custom_formula", columnDefinition = "TEXT")
    private String customFormula;

    @Column(name = "is_mandatory")
    private Boolean isMandatory = false;

    @Column(nullable = false)
    private String status = "MAPPED";

    @Column(name = "last_modified")
    private ZonedDateTime lastModified = ZonedDateTime.now();

    public EcommerceMappingEntity() {}

    public EcommerceMappingEntity(UUID projectId, String channel, String canonicalField, String targetField,
                                  String targetType, String transformationRule, String customFormula,
                                  Boolean isMandatory, String status) {
        this.projectId = projectId;
        this.channel = channel;
        this.canonicalField = canonicalField;
        this.targetField = targetField;
        this.targetType = targetType;
        this.transformationRule = transformationRule != null ? transformationRule : "DIRECT";
        this.customFormula = customFormula;
        this.isMandatory = isMandatory != null ? isMandatory : false;
        this.status = status != null ? status : "MAPPED";
        this.lastModified = ZonedDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }

    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }

    public String getCanonicalField() { return canonicalField; }
    public void setCanonicalField(String canonicalField) { this.canonicalField = canonicalField; }

    public String getTargetField() { return targetField; }
    public void setTargetField(String targetField) { this.targetField = targetField; }

    public String getTargetType() { return targetType; }
    public void setTargetType(String targetType) { this.targetType = targetType; }

    public String getTransformationRule() { return transformationRule; }
    public void setTransformationRule(String transformationRule) { this.transformationRule = transformationRule; }

    public String getCustomFormula() { return customFormula; }
    public void setCustomFormula(String customFormula) { this.customFormula = customFormula; }

    public Boolean getIsMandatory() { return isMandatory; }
    public void setIsMandatory(Boolean isMandatory) { this.isMandatory = isMandatory; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public ZonedDateTime getLastModified() { return lastModified; }
    public void setLastModified(ZonedDateTime lastModified) { this.lastModified = lastModified; }
}
