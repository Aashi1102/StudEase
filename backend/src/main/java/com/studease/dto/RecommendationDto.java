package com.studease.dto;

public record RecommendationDto(
        DepartmentDto department,
        String matchType,
        String reason) {

    public static final String PRIMARY = "PRIMARY";
    public static final String SECONDARY = "SECONDARY";
    public static final String BRIDGE = "BRIDGE";
}
