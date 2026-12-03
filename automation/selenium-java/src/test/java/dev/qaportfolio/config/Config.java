package dev.qaportfolio.config;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * Reads settings from (in order): JVM system property, environment variable, then a git-ignored .env file
 * in the project folder. Secrets (QA account password) only ever live in .env or CI secrets.
 */
public final class Config {

    private static final Map<String, String> DOT_ENV = loadDotEnv(Path.of(".env"));

    private Config() {
    }

    public static Optional<String> get(String key) {
        String value = System.getProperty(key);
        if (value == null || value.isBlank()) value = System.getenv(key);
        if (value == null || value.isBlank()) value = DOT_ENV.get(key);
        return Optional.ofNullable(value).filter(v -> !v.isBlank());
    }

    public static String get(String key, String fallback) {
        return get(key).orElse(fallback);
    }

    public static String champzzBaseUrl() {
        return get("CHAMPZZ_BASE_URL", "https://champzz.vercel.app");
    }

    public static String zebraishBaseUrl() {
        return get("ZEBRAISH_BASE_URL", "https://zebraish.com");
    }

    public static String saucedemoBaseUrl() {
        return get("SAUCEDEMO_BASE_URL", "https://www.saucedemo.com");
    }

    public static boolean headless() {
        return Boolean.parseBoolean(get("HEADLESS", "true"));
    }

    private static Map<String, String> loadDotEnv(Path file) {
        Map<String, String> values = new HashMap<>();
        if (!Files.exists(file)) return values;
        try {
            for (String line : Files.readAllLines(file)) {
                String trimmed = line.trim();
                if (trimmed.isEmpty() || trimmed.startsWith("#") || !trimmed.contains("=")) continue;
                int eq = trimmed.indexOf('=');
                values.put(trimmed.substring(0, eq).trim(), trimmed.substring(eq + 1).trim());
            }
        } catch (IOException e) {
            throw new IllegalStateException("Cannot read " + file.toAbsolutePath(), e);
        }
        return values;
    }
}
