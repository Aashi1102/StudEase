package com.studease.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.studease.config.AppProperties;
import com.studease.exception.ApiException;

/**
 * The presentation trigger is disabled unless the operator configures a key,
 * and it can only change requests that were created with the same key present.
 */
@Service
public class DemoAccessService {

    private final AppProperties properties;

    public DemoAccessService(AppProperties properties) {
        this.properties = properties;
    }

    public boolean isConfigured() {
        String key = properties.getDemo().getControlKey();
        return key != null && !key.isBlank();
    }

    public void requireValidKey(String providedKey) {
        if (!isConfigured()) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "Demonstration controls are disabled on this deployment.");
        }
        if (providedKey == null || !constantTimeEquals(providedKey, properties.getDemo().getControlKey())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "The presentation key is not valid.");
        }
    }

    public boolean keyIsValid(String providedKey) {
        return isConfigured() && providedKey != null
                && constantTimeEquals(providedKey, properties.getDemo().getControlKey());
    }

    private boolean constantTimeEquals(String left, String right) {
        return MessageDigest.isEqual(
                left.getBytes(StandardCharsets.UTF_8),
                right.getBytes(StandardCharsets.UTF_8));
    }
}
