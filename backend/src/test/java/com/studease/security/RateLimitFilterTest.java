package com.studease.security;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import com.studease.config.AppProperties;

class RateLimitFilterTest {

    private final RateLimitFilter filter = new RateLimitFilter(new AppProperties());

    @Test
    void blocksAfterTheLimitInsideTheWindow() {
        long now = 1_000_000L;
        assertThat(filter.tryAcquire("ip|triage", 3, now)).isTrue();
        assertThat(filter.tryAcquire("ip|triage", 3, now + 10)).isTrue();
        assertThat(filter.tryAcquire("ip|triage", 3, now + 20)).isTrue();
        assertThat(filter.tryAcquire("ip|triage", 3, now + 30)).isFalse();
    }

    @Test
    void allowsAgainAfterTheWindowPasses() {
        long now = 2_000_000L;
        assertThat(filter.tryAcquire("ip|track", 1, now)).isTrue();
        assertThat(filter.tryAcquire("ip|track", 1, now + 59_000)).isFalse();
        assertThat(filter.tryAcquire("ip|track", 1, now + 61_000)).isTrue();
    }

    @Test
    void separateClientsAndRoutesHaveSeparateWindows() {
        long now = 3_000_000L;
        assertThat(filter.tryAcquire("a|triage", 1, now)).isTrue();
        assertThat(filter.tryAcquire("b|triage", 1, now)).isTrue();
        assertThat(filter.tryAcquire("a|track", 1, now)).isTrue();
    }
}
