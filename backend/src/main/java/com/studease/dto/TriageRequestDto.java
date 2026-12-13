package com.studease.dto;

import com.studease.entity.ConcernCategory;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

/**
 * Optional check-in payload. A student may send only a card, only free text,
 * or both. No identifying field exists on purpose.
 */
public record TriageRequestDto(
        ConcernCategory primaryConcern,
        @Size(max = 1500, message = "Please keep your description under 1500 characters.") String concernText,
        @Min(value = 1, message = "Intensity must be between 1 and 5.")
        @Max(value = 5, message = "Intensity must be between 1 and 5.")
        Integer intensity,
        boolean immediateDanger) {
}
