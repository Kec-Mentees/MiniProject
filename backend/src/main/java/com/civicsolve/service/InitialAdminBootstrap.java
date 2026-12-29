package com.civicsolve.service;

import com.civicsolve.config.AppProperties;
import com.civicsolve.config.DomainConstants;
import com.civicsolve.model.UserEntity;
import com.civicsolve.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

/** Creates one explicitly configured administrator on a new, empty database. */
@Component
public class InitialAdminBootstrap implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(InitialAdminBootstrap.class);

    private final AppProperties.BootstrapAdmin config;
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public InitialAdminBootstrap(AppProperties properties, UserRepository users, PasswordEncoder passwordEncoder) {
        this.config = properties.bootstrapAdmin();
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (config == null || !config.enabled()) return;
        if (users.count() > 0) {
            log.info("Initial admin bootstrap skipped because the database already contains users.");
            return;
        }
        if (blank(config.name()) || blank(config.email()) || blank(config.phone()) || blank(config.password())) {
            throw new IllegalStateException("APP_BOOTSTRAP_ADMIN_ENABLED requires name, email, phone, and password.");
        }
        if (!config.phone().matches("\\d{10}")) {
            throw new IllegalStateException("APP_BOOTSTRAP_ADMIN_PHONE must contain exactly 10 digits.");
        }
        if (config.password().length() < 12) {
            throw new IllegalStateException("APP_BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters long.");
        }

        UserEntity admin = new UserEntity();
        admin.setId("usr-admin-" + UUID.randomUUID());
        admin.setName(config.name().trim());
        admin.setEmail(config.email().trim().toLowerCase());
        admin.setPhone(config.phone());
        admin.setRole(DomainConstants.ROLE_ADMIN);
        admin.setEmailVerified(true);
        admin.setPasswordHash(passwordEncoder.encode(config.password()));
        admin.setCreatedAt(Instant.now());
        users.save(admin);
        log.info("Initial administrator account created from environment configuration.");
    }

    private boolean blank(String value) {
        return value == null || value.isBlank();
    }
}
