package com.studease.dto;

import com.studease.entity.RequestStatus;

import jakarta.validation.constraints.NotNull;

public record DemoStatusUpdateDto(
        @NotNull(message = "Choose a demonstration status.") RequestStatus status) {
}
