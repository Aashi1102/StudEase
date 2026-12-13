package com.studease.dto;

import java.time.Instant;

public record StatusEventDto(
        String status,
        String label,
        String note,
        Instant at) {
}
