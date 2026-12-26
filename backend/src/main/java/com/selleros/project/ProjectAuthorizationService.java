package com.selleros.project;

import com.selleros.auth.UserEntity;
import com.selleros.auth.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class ProjectAuthorizationService {

    public static final UUID DEFAULT_ORG_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public ProjectAuthorizationService(ProjectRepository projectRepository, UserRepository userRepository) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    public UUID resolveCurrentOrganizationId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getPrincipal() instanceof String email) {
            return userRepository.findByEmail(email)
                    .map(UserEntity::getOrganizationId)
                    .orElse(DEFAULT_ORG_ID);
        }
        return DEFAULT_ORG_ID;
    }

    public String resolveCurrentActorEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getPrincipal() instanceof String email && !"anonymousUser".equals(email)) {
            return email;
        }
        return "operator@selleros.com";
    }

    public ProjectEntity verifyProjectAccess(UUID projectId) {
        UUID orgId = resolveCurrentOrganizationId();
        return projectRepository.findByIdAndOrganizationId(projectId, orgId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found or access denied for current organization"
                ));
    }
}
