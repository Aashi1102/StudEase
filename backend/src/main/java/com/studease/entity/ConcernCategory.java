package com.studease.entity;

/**
 * Concern categories used by the check-in cards, the AI classification and
 * the department catalogue. The allow-list is deliberately closed so that an
 * AI response can never invent a category or a department.
 */
public enum ConcernCategory {
    ACADEMIC_STRESS("Academic pressure"),
    WELLBEING("Emotional wellbeing"),
    FINANCIAL("Financial difficulties"),
    ACCOMMODATION("Accommodation problems"),
    PERSONAL("Personal difficulties"),
    HEALTH("Health-related concerns"),
    CAREER("Career-related concerns"),
    OTHER("Other concerns");

    private final String label;

    ConcernCategory(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static boolean isKnown(String value) {
        if (value == null) {
            return false;
        }
        for (ConcernCategory category : values()) {
            if (category.name().equals(value)) {
                return true;
            }
        }
        return false;
    }
}
