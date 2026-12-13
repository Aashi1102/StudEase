package com.studease.service;

import java.security.SecureRandom;
import java.util.Base64;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.studease.repository.SupportRequestRepository;

/**
 * Generates the public Request ID and the secret retrieval code. Only a BCrypt
 * hash of the retrieval code is stored.
 */
@Component
public class RequestCredentials {

    private static final int MAX_ID_ATTEMPTS = 25;
    private static final int TOKEN_BYTES = 18;

    private final SecureRandom random = new SecureRandom();
    private final PasswordEncoder passwordEncoder;
    private final SupportRequestRepository repository;

    public RequestCredentials(PasswordEncoder passwordEncoder, SupportRequestRepository repository) {
        this.passwordEncoder = passwordEncoder;
        this.repository = repository;
    }

    public String newRequestId() {
        for (int attempt = 0; attempt < MAX_ID_ATTEMPTS; attempt++) {
            String candidate = "CC-" + (1000 + random.nextInt(9000));
            if (!repository.existsByRequestId(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Could not allocate a unique Request ID");
    }

    public String newTrackingCode() {
        byte[] bytes = new byte[TOKEN_BYTES];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public String hash(String trackingCode) {
        return passwordEncoder.encode(trackingCode);
    }

    public boolean matches(String trackingCode, String hash) {
        if (trackingCode == null || hash == null) {
            return false;
        }
        return passwordEncoder.matches(trackingCode, hash);
    }
}
