package com.studease.ai;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.studease.config.AppProperties;
import com.studease.entity.ConcernCategory;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;

/**
 * Exercises the real HTTP client and parser against a local stub that speaks
 * the Gemini response shape. No external network call is made.
 */
class GeminiConcernClassifierTest {

    private HttpServer server;
    private final AtomicReference<String> lastApiKey = new AtomicReference<>();
    private final AtomicReference<String> responseBody = new AtomicReference<>();
    private int status = 200;

    @BeforeEach
    void startServer() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            lastApiKey.set(exchange.getRequestHeaders().getFirst("x-goog-api-key"));
            byte[] bytes = responseBody.get().getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(status, bytes.length);
            try (OutputStream out = exchange.getResponseBody()) {
                out.write(bytes);
            }
        });
        server.start();
    }

    @AfterEach
    void stopServer() {
        server.stop(0);
    }

    private GeminiConcernClassifier classifier() {
        AppProperties properties = new AppProperties();
        properties.getGemini().setApiKey("test-key");
        properties.getGemini().setModel("test-model");
        properties.getGemini().setBaseUrl("http://127.0.0.1:" + server.getAddress().getPort());
        properties.getGemini().setTimeoutMs(3000);
        return new GeminiConcernClassifier(properties, new ObjectMapper());
    }

    private String geminiEnvelope(String classificationJson) {
        return """
                {"candidates":[{"content":{"parts":[{"text":%s}]},"finishReason":"STOP"}]}
                """.formatted(new ObjectMapper().valueToTree(classificationJson).toString());
    }

    @Test
    void parsesAndValidatesAStructuredGeminiResponse() {
        responseBody.set(geminiEnvelope("""
                {"category":"ACADEMIC_STRESS","secondaryCategory":"WELLBEING","intent":"FIND_SUPPORT",
                 "confidence":0.91,"suggestedTags":["deadlines","sleep"]}
                """));

        ConcernClassification result = classifier().classify(
                "Two assignments are late and I cannot sleep.", ConcernCategory.ACADEMIC_STRESS, 4);

        assertThat(result.category()).isEqualTo(ConcernCategory.ACADEMIC_STRESS);
        assertThat(result.secondaryCategory()).isEqualTo(ConcernCategory.WELLBEING);
        assertThat(result.confidence()).isEqualTo(0.91d);
        assertThat(result.source()).isEqualTo(ConcernClassification.SOURCE_GEMINI);
        assertThat(lastApiKey.get()).isEqualTo("test-key");
    }

    @Test
    void rejectsAnInventedCategoryFromTheModel() {
        responseBody.set(geminiEnvelope("{\"category\":\"MAGIC_DEPARTMENT\",\"confidence\":0.9}"));

        assertThatThrownBy(() -> classifier().classify("hello", null, null))
                .isInstanceOf(AiClassificationException.class);
    }

    @Test
    void surfacesHttpFailuresForTheFallbackPath() {
        status = 500;
        responseBody.set("{\"error\":{\"message\":\"boom\"}}");

        assertThatThrownBy(() -> classifier().classify("hello", null, null))
                .isInstanceOf(AiClassificationException.class);
    }

    @Test
    void refusesToCallWhenNoKeyIsConfigured() {
        AppProperties properties = new AppProperties();
        GeminiConcernClassifier unconfigured = new GeminiConcernClassifier(properties, new ObjectMapper());

        assertThatThrownBy(() -> unconfigured.classify("hello", null, null))
                .isInstanceOf(AiClassificationException.class)
                .hasMessageContaining("not configured");
    }
}
