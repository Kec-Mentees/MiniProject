package com.civicsolve.util;

import java.net.URI;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

public final class TextValidation {
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*"
                    + "@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\\.)+"
                    + "[A-Za-z](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])$"
    );

    private TextValidation() {}

    public static String trim(String value) {
        return value == null ? "" : value.trim();
    }

    public static String generateId(String prefix) {
        return prefix + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
    }

    public static int countWords(String text) {
        String trimmed = trim(text);
        if (trimmed.isEmpty()) return 0;
        return trimmed.split("\\s+").length;
    }

    public static int countUniqueWords(String text) {
        String trimmed = trim(text);
        if (trimmed.isEmpty()) return 0;
        Set<String> unique = new HashSet<>();
        Arrays.stream(trimmed.split("\\s+"))
                .map(w -> w.toLowerCase().replaceAll("^[^\\w]+|[^\\w]+$", ""))
                .filter(w -> !w.isEmpty())
                .forEach(unique::add);
        return unique.size();
    }

    public static boolean isValidHttpsUrl(String urlString) {
        String trimmed = trim(urlString);
        if (trimmed.isEmpty()) return false;
        try {
            URI uri = URI.create(trimmed);
            return "https".equalsIgnoreCase(uri.getScheme()) && uri.getHost() != null && !uri.getHost().isBlank();
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }

    public static boolean isValidPassword(String password) {
        if (password == null || password.length() < 8) return false;
        if (password.matches(".*\\s.*")) return false;
        return password.matches(".*[A-Za-z].*") && password.matches(".*\\d.*");
    }

    public static boolean isValidName(String name) {
        String trimmed = trim(name);
        return trimmed.length() >= 3 && trimmed.length() <= 50 && trimmed.matches("^[A-Za-z.\\s]+$");
    }

    public static boolean isValidPhone(String phone) {
        return trim(phone).matches("^[6-9]\\d{9}$");
    }

    public static boolean isValidEmail(String email) {
        String trimmed = trim(email);
        int atIndex = trimmed.indexOf('@');
        return trimmed.length() <= 254
                && atIndex > 0
                && atIndex <= 64
                && EMAIL_PATTERN.matcher(trimmed).matches();
    }
}
