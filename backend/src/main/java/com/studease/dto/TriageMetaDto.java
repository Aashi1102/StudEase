package com.studease.dto;

public record TriageMetaDto(
        String classificationSource,
        boolean aiConfigured,
        String disclaimer) {
}
