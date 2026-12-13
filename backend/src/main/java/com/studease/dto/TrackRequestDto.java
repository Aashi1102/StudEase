package com.studease.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record TrackRequestDto(
        @NotBlank(message = "Enter your Request ID.")
        @Pattern(regexp = "^CC-[0-9]{4}$", message = "Request IDs look like CC-4821.")
        String requestId,
        @NotBlank(message = "Enter your tracking code.")
        @Size(min = 16, max = 64, message = "The tracking code is not valid.")
        String trackingCode) {
}
