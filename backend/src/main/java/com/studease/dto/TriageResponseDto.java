package com.studease.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.ALWAYS)
public record TriageResponseDto(
        ClassificationDto classification,
        RoutingDto routing,
        UrgentGuidanceDto urgent,
        TriageMetaDto meta) {
}
