package com.studease.dto;

import java.time.Instant;
import java.util.List;

public record TrackedRequestDto(
        String requestId,
        String status,
        String statusLabel,
        int statusStep,
        int statusTotalSteps,
        DepartmentDto department,
        String nextStep,
        Instant createdAt,
        Instant updatedAt,
        boolean demonstration,
        List<StatusEventDto> timeline,
        String notice) {
}
