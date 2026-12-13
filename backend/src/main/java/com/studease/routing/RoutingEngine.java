package com.studease.routing;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.studease.ai.ConcernClassification;
import com.studease.entity.ConcernCategory;
import com.studease.entity.Department;

/**
 * Deterministic routing. Department records come only from the catalogue that
 * the university controls; the AI output is limited to a validated category.
 */
@Component
public class RoutingEngine {

    private static final Map<ConcernCategory, List<String>> PREFERRED = new EnumMap<>(ConcernCategory.class);
    private static final Map<ConcernCategory, List<String>> BRIDGES = new EnumMap<>(ConcernCategory.class);

    static {
        PREFERRED.put(ConcernCategory.ACADEMIC_STRESS, List.of("ACADEMIC_COUNSELLING", "FACULTY_MENTORING"));
        PREFERRED.put(ConcernCategory.WELLBEING, List.of("STUDENT_WELLBEING", "FACULTY_MENTORING"));
        PREFERRED.put(ConcernCategory.FINANCIAL, List.of("FINANCIAL_AID", "STUDENT_GRIEVANCE"));
        PREFERRED.put(ConcernCategory.ACCOMMODATION, List.of("HOSTEL_ACCOMMODATION", "STUDENT_GRIEVANCE"));
        PREFERRED.put(ConcernCategory.PERSONAL, List.of("STUDENT_WELLBEING", "FACULTY_MENTORING"));
        PREFERRED.put(ConcernCategory.HEALTH, List.of("MEDICAL_CENTRE", "STUDENT_WELLBEING"));
        PREFERRED.put(ConcernCategory.CAREER, List.of("CAREER_DEVELOPMENT", "FACULTY_MENTORING"));
        PREFERRED.put(ConcernCategory.OTHER, List.of("STUDENT_WELLBEING", "STUDENT_GRIEVANCE"));

        BRIDGES.put(ConcernCategory.ACADEMIC_STRESS, List.of("FACULTY_MENTORING", "STUDENT_GRIEVANCE"));
        BRIDGES.put(ConcernCategory.WELLBEING, List.of("FACULTY_MENTORING", "STUDENT_WELLBEING"));
        BRIDGES.put(ConcernCategory.FINANCIAL, List.of("STUDENT_GRIEVANCE", "FACULTY_MENTORING"));
        BRIDGES.put(ConcernCategory.ACCOMMODATION, List.of("STUDENT_GRIEVANCE", "FACULTY_MENTORING"));
        BRIDGES.put(ConcernCategory.PERSONAL, List.of("FACULTY_MENTORING", "STUDENT_GRIEVANCE"));
        BRIDGES.put(ConcernCategory.HEALTH, List.of("FACULTY_MENTORING", "STUDENT_GRIEVANCE"));
        BRIDGES.put(ConcernCategory.CAREER, List.of("FACULTY_MENTORING", "STUDENT_GRIEVANCE"));
        BRIDGES.put(ConcernCategory.OTHER, List.of("STUDENT_GRIEVANCE", "FACULTY_MENTORING"));
    }

    public RoutingPlan route(ConcernClassification classification, List<Department> catalogue) {
        Objects.requireNonNull(classification, "classification is required");
        if (classification.category() == null) {
            throw new IllegalArgumentException("Unknown category");
        }
        List<Department> active = catalogue == null ? List.of()
                : catalogue.stream().filter(Department::isActive).toList();
        if (active.isEmpty()) {
            return new RoutingPlan(null, null, null, null, null, null, List.of(),
                    "No departments are configured in the catalogue.");
        }

        List<String> preferences = new ArrayList<>(PREFERRED.getOrDefault(classification.category(), List.of()));
        Department primary = firstMatching(preferences, active)
                .orElseGet(() -> fallbackDepartment(classification.category(), active));

        Department secondary = null;
        String secondaryReason = null;
        ConcernCategory secondaryCategory = classification.secondaryCategory();
        if (secondaryCategory != null && secondaryCategory != classification.category()) {
            Department candidate = firstMatching(
                    PREFERRED.getOrDefault(secondaryCategory, List.of()), active).orElse(null);
            if (candidate != null && !candidate.getId().equals(primary.getId())) {
                secondary = candidate;
                secondaryReason = "Your words also point to " + secondaryCategory.getLabel().toLowerCase()
                        + ", which this team covers.";
            }
        }
        if (secondary == null) {
            secondary = active.stream()
                    .filter(department -> !department.getId().equals(primary.getId()))
                    .filter(department -> department.getCategory() == classification.category())
                    .findFirst()
                    .orElse(null);
            if (secondary != null) {
                secondaryReason = "Another team in the same support area may help if the first is busy.";
            }
        }

        String primaryReason = "Selected because your concern was classified as "
                + classification.category().getLabel().toLowerCase() + ".";
        if (!classification.tags().isEmpty()) {
            primaryReason += " Matched signals: " + String.join(", ", classification.tags()) + ".";
        }

        Set<Long> shown = new LinkedHashSet<>();
        shown.add(primary.getId());
        if (secondary != null) {
            shown.add(secondary.getId());
        }

        Department bridge = null;
        String bridgeReason = null;
        for (String code : BRIDGES.getOrDefault(classification.category(), List.of())) {
            Optional<Department> candidate = active.stream()
                    .filter(Department::isZeroWaitBridge)
                    .filter(department -> department.getCode().equals(code))
                    .filter(department -> !shown.contains(department.getId()))
                    .findFirst();
            if (candidate.isPresent()) {
                bridge = candidate.get();
                bridgeReason = "A same-day, no-appointment option while you wait for the main service.";
                shown.add(bridge.getId());
                break;
            }
        }

        List<Department> remaining = active.stream()
                .filter(department -> !shown.contains(department.getId()))
                .toList();

        String notice = bridge != null
                ? "Two focused matches and one same-day bridge are shown. Serving details are demonstration data until the university verifies them."
                : "Two focused matches are shown. Serving details are demonstration data until the university verifies them.";

        return new RoutingPlan(primary, primaryReason, secondary, secondaryReason,
                bridge, bridgeReason, remaining, notice);
    }

    private Optional<Department> firstMatching(List<String> codes, List<Department> active) {
        for (String code : codes) {
            Optional<Department> match = active.stream()
                    .filter(department -> department.getCode().equals(code))
                    .findFirst();
            if (match.isPresent()) {
                return match;
            }
        }
        return Optional.empty();
    }

    private Department fallbackDepartment(ConcernCategory category, List<Department> active) {
        return active.stream()
                .filter(department -> department.getCategory() == category)
                .findFirst()
                .or(() -> firstMatching(PREFERRED.get(ConcernCategory.OTHER), active))
                .orElseGet(() -> active.stream().findFirst().orElse(null));
    }
}
