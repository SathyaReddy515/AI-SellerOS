package com.selleros.marketplace;

import jakarta.persistence.*;
import java.time.ZonedDateTime;
import java.util.UUID;

@Entity
@Table(name = "mapping_history")
public class MappingHistoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "project_id", nullable = false)
    private UUID projectId;

    @Column(nullable = false)
    private String channel;

    @Column(nullable = false)
    private String action; // CREATED, UPDATED, DELETED, RESET

    @Column(columnDefinition = "TEXT", nullable = false)
    private String summary;

    @Column(name = "changed_by")
    private String changedBy;

    @Column(name = "changed_at")
    private ZonedDateTime changedAt = ZonedDateTime.now();

    public MappingHistoryEntity() {}

    public MappingHistoryEntity(UUID projectId, String channel, String action, String summary, String changedBy) {
        this.projectId = projectId;
        this.channel = channel;
        this.action = action;
        this.summary = summary;
        this.changedBy = changedBy;
        this.changedAt = ZonedDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }

    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public String getChangedBy() { return changedBy; }
    public void setChangedBy(String changedBy) { this.changedBy = changedBy; }

    public ZonedDateTime getChangedAt() { return changedAt; }
    public void setChangedAt(ZonedDateTime changedAt) { this.changedAt = changedAt; }
}
