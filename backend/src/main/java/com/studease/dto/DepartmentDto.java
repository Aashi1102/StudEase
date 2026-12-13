package com.studease.dto;

import java.util.List;

import com.studease.entity.Department;

public record DepartmentDto(
        Long id,
        String code,
        String name,
        String category,
        String categoryLabel,
        String description,
        List<String> services,
        String contactEmail,
        String contactPhone,
        String operatingHours,
        String waitingTime,
        String cost,
        String confidentialityPolicy,
        String firstTenMinutes,
        String nextStep,
        String verificationStatus,
        String verificationLabel,
        boolean zeroWaitBridge) {

    public static DepartmentDto from(Department department) {
        return new DepartmentDto(
                department.getId(),
                department.getCode(),
                department.getName(),
                department.getCategory().name(),
                department.getCategory().getLabel(),
                department.getShortDescription(),
                List.copyOf(department.getServices()),
                department.getContactEmail(),
                department.getContactPhone(),
                department.getOperatingHours(),
                department.getWaitingTime(),
                department.getCost(),
                department.getConfidentialityPolicy(),
                department.getFirstTenMinutes(),
                department.getNextStep(),
                department.getVerificationStatus().name(),
                department.getVerificationStatus().getLabel(),
                department.isZeroWaitBridge());
    }

    public static DepartmentDto summary(Department department) {
        DepartmentDto full = from(department);
        return new DepartmentDto(
                full.id(),
                full.code(),
                full.name(),
                full.category(),
                full.categoryLabel(),
                full.description(),
                List.of(),
                null,
                full.contactPhone(),
                full.operatingHours(),
                full.waitingTime(),
                full.cost(),
                null,
                null,
                null,
                full.verificationStatus(),
                full.verificationLabel(),
                full.zeroWaitBridge());
    }
}
