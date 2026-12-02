package com.planova.audit;

import com.planova.access.AccessService;
import com.planova.common.PageResponse;
import com.planova.identity.Actor;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class AuditController {

    private final AuditQueryService audit;
    private final AccessService access;

    public AuditController(AuditQueryService audit, AccessService access) {
        this.audit = audit;
        this.access = access;
    }

    /** Team-only members use the scoped history on each incident. */
    @GetMapping("/plans/{planId}/audit")
    public PageResponse<AuditQueryService.Entry> forPlan(Authentication auth, @PathVariable UUID planId,
                                                         @RequestParam(required = false) String action,
                                                         @RequestParam(defaultValue = "0") int page,
                                                         @RequestParam(defaultValue = "20") int size) {
        Actor actor = Actor.of(auth);
        if (access.requireRead(planId, actor).planRole() == null && !actor.isAdmin()) {
            throw com.planova.common.ApiException.forbidden("FORBIDDEN", "Plan audit requires a plan role");
        }
        return audit.search(planId, action, page, size);
    }

    /** Everything, including user-management and system events. Administrators only. */
    @GetMapping("/admin/audit")
    @PreAuthorize("hasRole('ADMIN')")
    public PageResponse<AuditQueryService.Entry> all(@RequestParam(required = false) String action,
                                                     @RequestParam(defaultValue = "0") int page,
                                                     @RequestParam(defaultValue = "20") int size) {
        return audit.search(null, action, page, size);
    }
}
