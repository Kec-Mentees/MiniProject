package com.civicsolve.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        Jwt jwt,
        Cors cors,
        Seed seed,
        BootstrapAdmin bootstrapAdmin,
        Cloudinary cloudinary
) {
    public record Jwt(String secret, long expirationSeconds) {}

    public record Cors(List<String> allowedOrigins) {}

    public record Seed(boolean enabled, String adminEmail, String adminPassword, String demoPassword) {}

    public record BootstrapAdmin(boolean enabled, String name, String email, String phone, String password) {}

    public record Cloudinary(String cloudName, String apiKey, String apiSecret) {
        public boolean isConfigured() {
            return cloudName != null && !cloudName.isBlank()
                    && apiKey != null && !apiKey.isBlank()
                    && apiSecret != null && !apiSecret.isBlank();
        }
    }
}
