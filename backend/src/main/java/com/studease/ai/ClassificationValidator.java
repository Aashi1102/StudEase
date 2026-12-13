package com.studease.ai;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import com.studease.entity.ConcernCategory;
import com.fasterxml.jackson.databind.JsonNode;

/**
 * Validates untrusted AI output against a closed allow-list. Any structural
 * problem makes the caller fall back to the deterministic keyword classifier.
 */
public final class ClassificationValidator {

    private static final int MAX_TAGS = 5;
    private static final int MAX_TAG_LENGTH = 40;

    private ClassificationValidator() {
    }

    public static ConcernClassification validate(JsonNode root) {
        if (root == null || !root.isObject()) {
            throw new AiClassificationException("AI response is not a JSON object");
        }

        String categoryValue = text(root, "category");
        if (!ConcernCategory.isKnown(categoryValue)) {
            throw new AiClassificationException("AI returned an unknown category");
        }
        ConcernCategory category = ConcernCategory.valueOf(categoryValue);

        ConcernCategory secondary = null;
        String secondaryValue = text(root, "secondaryCategory");
        if (secondaryValue != null) {
            String normalised = secondaryValue.toUpperCase(Locale.ROOT);
            if (ConcernCategory.isKnown(normalised) && !normalised.equals(categoryValue)) {
                secondary = ConcernCategory.valueOf(normalised);
            }
        }

        double confidence = root.has("confidence") && root.get("confidence").isNumber()
                ? root.get("confidence").asDouble()
                : 0.5d;
        if (Double.isNaN(confidence) || Double.isInfinite(confidence) || confidence < 0 || confidence > 1) {
            confidence = Math.min(1.0d, Math.max(0.0d, confidence));
            if (Double.isNaN(confidence)) {
                confidence = 0.5d;
            }
        }

        String intent = text(root, "intent");
        if (intent == null || !intent.equals("FIND_SUPPORT")) {
            intent = "FIND_SUPPORT";
        }

        List<String> tags = new ArrayList<>();
        JsonNode tagsNode = root.get("suggestedTags");
        if (tagsNode != null && tagsNode.isArray()) {
            for (JsonNode tagNode : tagsNode) {
                if (!tagNode.isTextual()) {
                    continue;
                }
                String clean = sanitise(tagNode.asText());
                if (clean.isEmpty()) {
                    continue;
                }
                if (clean.length() > MAX_TAG_LENGTH) {
                    clean = clean.substring(0, MAX_TAG_LENGTH);
                }
                if (!tags.contains(clean)) {
                    tags.add(clean);
                }
                if (tags.size() == MAX_TAGS) {
                    break;
                }
            }
        }

        return new ConcernClassification(
                category,
                secondary,
                intent,
                Math.round(confidence * 100.0d) / 100.0d,
                tags,
                ConcernClassification.SOURCE_GEMINI,
                "Gemini classified your words into one of eight support categories.");
    }

    private static String text(JsonNode root, String field) {
        JsonNode node = root.get(field);
        if (node == null || !node.isTextual()) {
            return null;
        }
        String value = node.asText().trim();
        return value.isEmpty() ? null : value;
    }

    static String sanitise(String input) {
        return input.replaceAll("<[^>]*>", " ")
                .replaceAll("[\\p{Cntrl}]", " ")
                .replaceAll("\\s+", " ")
                .trim()
                .toLowerCase(Locale.ROOT);
    }
}
