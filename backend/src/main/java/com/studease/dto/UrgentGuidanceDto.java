package com.studease.dto;

import java.util.List;

public record UrgentGuidanceDto(
        String title,
        String message,
        List<String> steps,
        String emergencyNumber,
        String crisisHelplineName,
        String crisisHelplineNumber,
        DepartmentDto urgentDepartment,
        String notice) {
}
