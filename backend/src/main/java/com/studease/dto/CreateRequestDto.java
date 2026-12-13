package com.studease.dto;

import com.studease.entity.ConcernCategory;

import jakarta.validation.constraints.NotNull;

/**
 * A support request stores only routing metadata. The student's free-text
 * concern is never stored.
 */
public record CreateRequestDto(
        @NotNull(message = "Choose the department you want to contact.") Long departmentId,
        @NotNull(message = "Choose the concern category.") ConcernCategory category) {
}
