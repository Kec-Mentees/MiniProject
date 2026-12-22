package com.civicsolve.security;

import com.civicsolve.exception.ApiException;
import com.civicsolve.model.UserEntity;
import com.civicsolve.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class CurrentUserService {
    private final UserRepository userRepository;

    public CurrentUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Optional<UserEntity> getOptionalUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof Jwt jwt)) {
            return Optional.empty();
        }
        String userId = jwt.getSubject();
        if (userId == null || userId.isBlank()) {
            return Optional.empty();
        }
        return userRepository.findById(userId).filter(u -> !u.isRemoved());
    }

    public UserEntity requireUser() {
        return getOptionalUser()
                .orElseThrow(() -> ApiException.unauthorized("Authentication required"));
    }
}
