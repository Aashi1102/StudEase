package com.studease.security;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Rejects oversized bodies and unexpected content types before they reach a
 * controller.
 */
public class RequestGuardFilter extends OncePerRequestFilter {

    static final long MAX_BODY_BYTES = 32 * 1024L;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        long declaredLength = request.getContentLengthLong();
        if (declaredLength > MAX_BODY_BYTES) {
            reject(response, HttpStatus.PAYLOAD_TOO_LARGE, "That request is too large.");
            return;
        }

        String method = request.getMethod();
        if (("POST".equals(method) || "PATCH".equals(method) || "PUT".equals(method))) {
            String contentType = request.getContentType();
            if (contentType != null && !contentType.toLowerCase().startsWith(MediaType.APPLICATION_JSON_VALUE)) {
                reject(response, HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Send this request as JSON.");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private void reject(HttpServletResponse response, HttpStatus status, String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"status\":" + status.value() + ",\"error\":\""
                + status.getReasonPhrase() + "\",\"message\":\"" + message + "\"}");
    }
}
