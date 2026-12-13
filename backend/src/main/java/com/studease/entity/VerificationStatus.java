package com.studease.entity;

public enum VerificationStatus {
    ILLUSTRATIVE("Demonstration data - not yet verified by the university"),
    VERIFIED("Verified by the university"),
    NEEDS_UPDATE("Previously verified, currently under review");

    private final String label;

    VerificationStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
