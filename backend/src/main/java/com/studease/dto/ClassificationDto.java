package com.studease.dto;

import java.util.List;

public record ClassificationDto(
        String category,
        String categoryLabel,
        String secondaryCategory,
        String secondaryCategoryLabel,
        String intent,
        double confidence,
        List<String> tags,
        String source,
        String explanation) {
}
