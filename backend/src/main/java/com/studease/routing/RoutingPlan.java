package com.studease.routing;

import java.util.List;

import com.studease.entity.Department;

public record RoutingPlan(
        Department primary,
        String primaryReason,
        Department secondary,
        String secondaryReason,
        Department bridge,
        String bridgeReason,
        List<Department> remaining,
        String notice) {
}
