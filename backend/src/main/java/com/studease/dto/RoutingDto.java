package com.studease.dto;

import java.util.List;

public record RoutingDto(
        List<RecommendationDto> recommendations,
        RecommendationDto bridge,
        List<DepartmentDto> otherDepartments,
        String notice) {
}
