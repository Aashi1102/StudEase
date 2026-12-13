package com.studease.ai;

import com.studease.entity.ConcernCategory;

public interface ConcernClassifier {

    /**
     * Classifies a concern. Implementations must never return a category that
     * is not in {@link ConcernCategory}.
     */
    ConcernClassification classify(String concernText, ConcernCategory selectedCard, Integer intensity);

    String name();
}
