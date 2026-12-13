package com.studease.dto;

import java.time.Instant;
import java.util.List;

public record ApiErrorDto(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path,
        List<FieldIssue> fieldErrors) {

    public record FieldIssue(String field, String message) {
    }
}
