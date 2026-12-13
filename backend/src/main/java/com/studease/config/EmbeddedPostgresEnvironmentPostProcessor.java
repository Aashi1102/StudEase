package com.studease.config;

import java.io.File;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;

/**
 * Starts a real local PostgreSQL instance when no database URL is configured.
 * Production deployments set DB_URL and skip this code path entirely.
 */
public class EmbeddedPostgresEnvironmentPostProcessor implements EnvironmentPostProcessor, Ordered {

    private static final Logger log = LoggerFactory.getLogger(EmbeddedPostgresEnvironmentPostProcessor.class);
    private static final Object LOCK = new Object();
    private static EmbeddedPostgres instance;
    private static int activePort;

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String mode = System.getenv().getOrDefault("STUDEASE_DB_MODE", "");
        if ("external".equalsIgnoreCase(mode)) {
            return;
        }
        String configuredUrl = environment.getProperty("spring.datasource.url");
        if (configuredUrl != null && !configuredUrl.isBlank()) {
            return;
        }

        synchronized (LOCK) {
            if (instance == null) {
                instance = start();
            }
        }

        Map<String, Object> properties = new LinkedHashMap<>();
        properties.put("spring.datasource.url",
                "jdbc:postgresql://localhost:" + activePort + "/postgres");
        properties.put("spring.datasource.username", "postgres");
        properties.put("spring.datasource.password", "");
        environment.getPropertySources().addFirst(new MapPropertySource("embeddedPostgres", properties));
    }

    private EmbeddedPostgres start() {
        int requestedPort = parsePort();
        String configuredDirectory = System.getProperty("studease.embedded.dataDir",
                System.getenv().getOrDefault("STUDEASE_EMBEDDED_DB_DIR",
                        System.getProperty("user.dir") + File.separator + ".pgdata"));
        File dataDirectory = new File(configuredDirectory);
        try {
            EmbeddedPostgres postgres = EmbeddedPostgres.builder()
                    .setPort(requestedPort)
                    .setDataDirectory(dataDirectory)
                    .setCleanDataDirectory(false)
                    .start();
            activePort = postgres.getPort();
            log.info("Local PostgreSQL started on port {} (data: {})",
                    activePort, dataDirectory.getAbsolutePath());
            Runtime.getRuntime().addShutdownHook(new Thread(() -> closeQuietly(postgres)));
            return postgres;
        } catch (IOException | RuntimeException firstFailure) {
            log.warn("Could not start local PostgreSQL on port {} ({}); retrying on a free port",
                    requestedPort, firstFailure.getMessage());
            try {
                EmbeddedPostgres postgres = EmbeddedPostgres.builder()
                        .setPort(0)
                        .start();
                activePort = postgres.getPort();
                log.info("Local PostgreSQL started on temporary port {}", activePort);
                Runtime.getRuntime().addShutdownHook(new Thread(() -> closeQuietly(postgres)));
                return postgres;
            } catch (IOException | RuntimeException secondFailure) {
                throw new IllegalStateException(
                        "No database is configured. Set DB_URL, DB_USERNAME and DB_PASSWORD for PostgreSQL, "
                                + "or allow the local embedded PostgreSQL instance to start.", secondFailure);
            }
        }
    }

    private int parsePort() {
        try {
            return Integer.parseInt(System.getProperty("studease.embedded.port",
                    System.getenv().getOrDefault("STUDEASE_EMBEDDED_DB_PORT", "55432")));
        } catch (NumberFormatException e) {
            return 55432;
        }
    }

    private void closeQuietly(EmbeddedPostgres postgres) {
        try {
            postgres.close();
        } catch (IOException e) {
            log.debug("Embedded PostgreSQL did not stop cleanly: {}", e.getMessage());
        }
    }

    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE;
    }
}
