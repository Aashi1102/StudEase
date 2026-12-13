package com.studease.ai;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

import com.studease.entity.ConcernCategory;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

class ClassificationValidatorTest {

    private final ObjectMapper mapper = new ObjectMapper();

    private JsonNode json(String value) throws Exception {
        return mapper.readTree(value);
    }

    @Test
    void acceptsAValidStructuredResponse() throws Exception {
        ConcernClassification result = ClassificationValidator.validate(json("""
                {"category":"ACADEMIC_STRESS","secondaryCategory":"WELLBEING","intent":"FIND_SUPPORT",
                 "confidence":0.91,"suggestedTags":["deadlines","sleep","academic_pressure"]}
                """));

        assertThat(result.category()).isEqualTo(ConcernCategory.ACADEMIC_STRESS);
        assertThat(result.secondaryCategory()).isEqualTo(ConcernCategory.WELLBEING);
        assertThat(result.confidence()).isEqualTo(0.91d);
        assertThat(result.tags()).containsExactly("deadlines", "sleep", "academic_pressure");
        assertThat(result.source()).isEqualTo(ConcernClassification.SOURCE_GEMINI);
    }

    @Test
    void rejectsAnUnknownCategory() throws Exception {
        assertThatThrownBy(() -> ClassificationValidator.validate(json(
                "{\"category\":\"INVENTED_DEPARTMENT\",\"confidence\":0.9}")))
                .isInstanceOf(AiClassificationException.class)
                .hasMessageContaining("unknown category");
    }

    @Test
    void rejectsNonObjectOutput() throws Exception {
        assertThatThrownBy(() -> ClassificationValidator.validate(json("\"hello\"")))
                .isInstanceOf(AiClassificationException.class);
    }

    @Test
    void clampsConfidenceAndDropsSelfSecondary() throws Exception {
        ConcernClassification result = ClassificationValidator.validate(json("""
                {"category":"HEALTH","secondaryCategory":"HEALTH","confidence":7.5}
                """));

        assertThat(result.confidence()).isEqualTo(1.0d);
        assertThat(result.secondaryCategory()).isNull();
    }

    @Test
    void sanitisesTagsAndLimitsTheirNumber() throws Exception {
        ConcernClassification result = ClassificationValidator.validate(json("""
                {"category":"OTHER","confidence":0.4,"suggestedTags":
                 ["<b>Deadline</b>","SLEEP","one","two","three","four","five"]}
                """));

        assertThat(result.tags()).hasSize(5);
        assertThat(result.tags().getFirst()).isEqualTo("deadline");
        assertThat(result.tags().get(1)).isEqualTo("sleep");
    }

    @Test
    void ignoresNonTextTags() throws Exception {
        ConcernClassification result = ClassificationValidator.validate(json("""
                {"category":"CAREER","confidence":0.5,"suggestedTags":[123,{"a":1},"internship"]}
                """));

        assertThat(result.tags()).containsExactly("internship");
    }
}
