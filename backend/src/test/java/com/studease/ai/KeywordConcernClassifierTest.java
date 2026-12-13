package com.studease.ai;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import com.studease.entity.ConcernCategory;

class KeywordConcernClassifierTest {

    private final KeywordConcernClassifier classifier = new KeywordConcernClassifier();

    @Test
    void classifiesTheAnanyaScenarioAsAcademicWithWellbeingSecondary() {
        ConcernClassification result = classifier.classify(
                "I am falling behind on two assignments and I am struggling to sleep.",
                ConcernCategory.ACADEMIC_STRESS, 4);

        assertThat(result.category()).isEqualTo(ConcernCategory.ACADEMIC_STRESS);
        assertThat(result.secondaryCategory()).isEqualTo(ConcernCategory.WELLBEING);
        assertThat(result.tags()).contains("assignment");
        assertThat(result.source()).isEqualTo(ConcernClassification.SOURCE_FALLBACK);
        assertThat(result.confidence()).isBetween(0.4d, 0.9d);
    }

    @Test
    void usesTheSelectedCardWhenNoTextIsGiven() {
        ConcernClassification result = classifier.classify(null, ConcernCategory.FINANCIAL, null);

        assertThat(result.category()).isEqualTo(ConcernCategory.FINANCIAL);
        assertThat(result.tags()).isEmpty();
        assertThat(result.explanation()).contains("selected the card");
    }

    @Test
    void detectsAccommodationKeywords() {
        ConcernClassification result = classifier.classify("My roommate in the hostel is very loud at night.", null, null);

        assertThat(result.category()).isEqualTo(ConcernCategory.ACCOMMODATION);
        assertThat(result.tags()).isNotEmpty();
    }

    @Test
    void fallsBackToOtherForUnrecognisedText() {
        ConcernClassification result = classifier.classify("qwerty asdf", null, null);

        assertThat(result.category()).isEqualTo(ConcernCategory.OTHER);
        assertThat(result.confidence()).isLessThanOrEqualTo(0.5d);
    }

    @Test
    void prefersTheSelectedCardWhenTextMatchesIt() {
        ConcernClassification result = classifier.classify("exam stress and deadlines", ConcernCategory.ACADEMIC_STRESS, 3);

        assertThat(result.category()).isEqualTo(ConcernCategory.ACADEMIC_STRESS);
        assertThat(result.confidence()).isBetween(0.5d, 0.9d);
    }
}
