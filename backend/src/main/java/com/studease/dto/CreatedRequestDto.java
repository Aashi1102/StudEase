package com.studease.dto;

import java.time.Instant;
import java.util.List;

public record CreatedRequestDto(
        String requestId,
        String trackingCode,
        String status,
        String statusLabel,
        DepartmentDto department,
        String nextStep,
        Instant createdAt,
        boolean demonstration,
        List<StatusEventDto> timeline,
        String notice) {
}
