package com.studease.security;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import com.studease.config.AppProperties;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Small in-memory sliding-window limiter for the public API. It also protects
 * the tracking endpoint against guessing attempts.
 */
public class RateLimitFilter extends OncePerRequestFilter {

    static final long WINDOW_MILLIS = 60_000L;
    private static final int MAX_TRACKED_KEYS = 20_000;

    private final AppProperties properties;
    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    public RateLimitFilter(AppProperties properties) {
        this.properties = properties;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        if (!properties.getRateLimit().isEnabled() || !request.getRequestURI().startsWith("/api/v1/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String route = routeKey(request);
        int limit = limitFor(request, route);
        String key = clientAddress(request) + "|" + route;

        if (!tryAcquire(key, limit, System.currentTimeMillis())) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.setHeader("Retry-After", "60");
            response.setHeader("X-RateLimit-Limit", String.valueOf(limit));
            response.setHeader("X-RateLimit-Remaining", "0");
            response.getWriter().write("{\"status\":429,\"error\":\"Too Many Requests\","
                    + "\"message\":\"Too many attempts. Please wait a minute and try again.\"}");
            return;
        }

        response.setHeader("X-RateLimit-Limit", String.valueOf(limit));
        filterChain.doFilter(request, response);
    }

    boolean tryAcquire(String key, int limit, long nowMillis) {
        if (hits.size() > MAX_TRACKED_KEYS) {
            hits.clear();
        }
        Deque<Long> window = hits.computeIfAbsent(key, ignored -> new ArrayDeque<>());
        synchronized (window) {
            while (!window.isEmpty() && nowMillis - window.peekFirst() >= WINDOW_MILLIS) {
                window.pollFirst();
            }
            if (window.size() >= limit) {
                return false;
            }
            window.addLast(nowMillis);
            return true;
        }
    }

    private String routeKey(HttpServletRequest request) {
        String path = request.getRequestURI();
        String method = request.getMethod();
        if (path.equals("/api/v1/triage") && method.equals("POST")) {
            return "triage";
        }
        if (path.equals("/api/v1/requests") && method.equals("POST")) {
            return "request-create";
        }
        if (path.equals("/api/v1/requests/track") && method.equals("POST")) {
            return "request-track";
        }
        if (path.startsWith("/api/v1/demo/")) {
            return "demo";
        }
        return "general";
    }

    private int limitFor(HttpServletRequest request, String route) {
        return switch (route) {
            case "triage" -> properties.getRateLimit().getTriagePerMinute();
            case "request-create" -> properties.getRateLimit().getRequestCreatePerMinute();
            case "request-track" -> properties.getRateLimit().getRequestTrackPerMinute();
            case "demo" -> 10;
            default -> 120;
        };
    }

    private String clientAddress(HttpServletRequest request) {
        String remote = request.getRemoteAddr();
        return remote == null ? "unknown" : remote;
    }
}
