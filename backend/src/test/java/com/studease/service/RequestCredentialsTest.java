package com.studease.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.HashSet;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.studease.repository.SupportRequestRepository;

class RequestCredentialsTest {

    private final SupportRequestRepository repository = mock(SupportRequestRepository.class);
    private final RequestCredentials credentials = new RequestCredentials(
            new BCryptPasswordEncoder(4), repository);

    @Test
    void requestIdsLookHumanReadable() {
        when(repository.existsByRequestId(anyString())).thenReturn(false);

        assertThat(credentials.newRequestId()).matches("CC-[0-9]{4}");
    }

    @Test
    void trackingCodesAreUnpredictableAndLongEnough() {
        Set<String> codes = new HashSet<>();
        for (int i = 0; i < 200; i++) {
            String code = credentials.newTrackingCode();
            assertThat(code.length()).isGreaterThanOrEqualTo(20);
            codes.add(code);
        }
        assertThat(codes).hasSize(200);
    }

    @Test
    void storesOnlyAHashAndVerifiesIt() {
        String code = credentials.newTrackingCode();
        String hash = credentials.hash(code);

        assertThat(hash).isNotEqualTo(code);
        assertThat(hash).startsWith("$2");
        assertThat(credentials.matches(code, hash)).isTrue();
        assertThat(credentials.matches(code + "x", hash)).isFalse();
        assertThat(credentials.matches(null, hash)).isFalse();
    }
}
