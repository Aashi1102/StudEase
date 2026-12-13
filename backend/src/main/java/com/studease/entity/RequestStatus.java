package com.studease.entity;

public enum RequestStatus {
    SUBMITTED("Submitted", 1),
    RECEIVED("Received by department", 2),
    IN_PROGRESS("In progress", 3),
    ACTION_REQUIRED("Action required", 4),
    RESOLVED("Resolved", 5);

    private final String label;
    private final int step;

    RequestStatus(String label, int step) {
        this.label = label;
        this.step = step;
    }

    public String getLabel() {
        return label;
    }

    public int getStep() {
        return step;
    }

    public static boolean isKnown(String value) {
        if (value == null) {
            return false;
        }
        for (RequestStatus status : values()) {
            if (status.name().equals(value)) {
                return true;
            }
        }
        return false;
    }
}
