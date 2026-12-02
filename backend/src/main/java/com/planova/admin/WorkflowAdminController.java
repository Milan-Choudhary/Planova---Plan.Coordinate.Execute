package com.planova.admin;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.planova.audit.AuditService;
import com.planova.common.ApiException;
import com.planova.identity.Actor;
import com.planova.incident.WorkflowConfig;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/workflow")
@PreAuthorize("hasRole('ADMIN')")
public class WorkflowAdminController {

    public record WorkflowView(String definitionId, String definitionJson, int version) {
    }

    public record WorkflowUpdate(int expectedVersion, WorkflowConfig config) {
    }

    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;
    private final AuditService audit;

    public WorkflowAdminController(JdbcTemplate jdbc, ObjectMapper mapper, AuditService audit) {
        this.jdbc = jdbc;
        this.mapper = mapper;
        this.audit = audit;
    }

    @GetMapping
    public WorkflowView active() {
        return jdbc.queryForObject("""
                SELECT id, definition::text, version FROM workflow_definition
                WHERE name = 'incident-default' AND status = 'ACTIVE'
                """, (rs, i) -> new WorkflowView(rs.getString(1), rs.getString(2), rs.getInt(3)));
    }

    @PutMapping
    @Transactional
    public WorkflowView update(Authentication auth, @RequestBody WorkflowUpdate request) {
        if (request.config() == null) {
            throw ApiException.badRequest("INVALID_WORKFLOW", "Workflow configuration is required");
        }
        var errors = request.config().validate();
        if (!errors.isEmpty()) {
            throw ApiException.badRequest("INVALID_WORKFLOW", String.join("; ", errors));
        }
        jdbc.query("SELECT pg_advisory_xact_lock(hashtextextended('incident-default', 0))", rs -> {});
        WorkflowView before = active();
        if (before.version() != request.expectedVersion()) {
            throw ApiException.conflict("STALE_VERSION", "Reload workflow settings before saving");
        }
        String json;
        try {
            if (request.config().equals(mapper.readValue(before.definitionJson(), WorkflowConfig.class))) {
                return before;
            }
            json = mapper.writeValueAsString(request.config());
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Cannot encode workflow configuration", e);
        }
        int next = jdbc.queryForObject(
                "SELECT max(version) + 1 FROM workflow_definition WHERE name = 'incident-default'", Integer.class);
        UUID id = UUID.randomUUID();
        jdbc.update("UPDATE workflow_definition SET status = 'RETIRED' WHERE id = ?", UUID.fromString(before.definitionId()));
        jdbc.update("""
                INSERT INTO workflow_definition (id, name, version, status, definition)
                VALUES (?, 'incident-default', ?, 'ACTIVE', CAST(? AS jsonb))
                """, id, next, json);
        audit.record(Actor.of(auth).id(), "WORKFLOW_UPDATED", "WORKFLOW_DEFINITION", id, null,
                Map.of("version", before.version()), Map.of("version", next));
        return new WorkflowView(id.toString(), json, next);
    }
}
