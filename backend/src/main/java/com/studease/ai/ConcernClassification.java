package com.studease.ai;

import java.util.List;

import com.studease.entity.ConcernCategory;

/**
 * Validated classification output. Only these fields are ever taken from the
 * AI response; departments are never part of the AI contract.
 */
public record ConcernClassification(
        ConcernCategory category,
        ConcernCategory secondaryCategory,
        String intent,
        double confidence,
        List<String> tags,
        String source,
        String explanation) {

    public static final String SOURCE_GEMINI = "GEMINI";
    public static final String SOURCE_FALLBACK = "KEYWORD_FALLBACK";

    public ConcernClassification {
        tags = tags == null ? List.of() : List.copyOf(tags);
    }
}
