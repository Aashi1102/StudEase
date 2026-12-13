package com.studease.routing;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.studease.ai.ConcernClassification;
import com.studease.entity.ConcernCategory;
import com.studease.entity.Department;
import com.studease.entity.VerificationStatus;

class RoutingEngineTest {

    private final RoutingEngine engine = new RoutingEngine();

    private Department department(long id, String code, ConcernCategory category, boolean bridge) {
        Department department = new Department();
        department.setId(id);
        department.setCode(code);
        department.setName(code);
        department.setCategory(category);
        department.setShortDescription("description");
        department.setActive(true);
        department.setZeroWaitBridge(bridge);
        department.setVerificationStatus(VerificationStatus.ILLUSTRATIVE);
        department.setOperatingHours("Mon-Fri");
        department.setWaitingTime("2 weeks");
        department.setCost("Free");
        department.setConfidentialityPolicy("Confidential");
        department.setFirstTenMinutes("They listen");
        department.setNextStep("Ask for an appointment");
        department.setDisplayOrder((int) id);
        department.setKeywords("keywords");
        return department;
    }

    private List<Department> catalogue() {
        List<Department> departments = new ArrayList<>();
        departments.add(department(1, "ACADEMIC_COUNSELLING", ConcernCategory.ACADEMIC_STRESS, false));
        departments.add(department(2, "STUDENT_WELLBEING", ConcernCategory.WELLBEING, true));
        departments.add(department(3, "FINANCIAL_AID", ConcernCategory.FINANCIAL, false));
        departments.add(department(4, "FACULTY_MENTORING", ConcernCategory.ACADEMIC_STRESS, true));
        departments.add(department(5, "MEDICAL_CENTRE", ConcernCategory.HEALTH, true));
        return departments;
    }

    private ConcernClassification classification(ConcernCategory primary, ConcernCategory secondary) {
        return new ConcernClassification(primary, secondary, "FIND_SUPPORT", 0.8,
                List.of("deadlines"), ConcernClassification.SOURCE_GEMINI, "explanation");
    }

    @Test
    void routesAcademicStressToCounsellingWithWellbeingSecondaryAndMentoringBridge() {
        RoutingPlan plan = engine.route(classification(ConcernCategory.ACADEMIC_STRESS, ConcernCategory.WELLBEING),
                catalogue());

        assertThat(plan.primary().getCode()).isEqualTo("ACADEMIC_COUNSELLING");
        assertThat(plan.secondary().getCode()).isEqualTo("STUDENT_WELLBEING");
        assertThat(plan.bridge().getCode()).isEqualTo("FACULTY_MENTORING");
        assertThat(plan.remaining()).extracting(Department::getCode)
                .containsExactly("FINANCIAL_AID", "MEDICAL_CENTRE");
        assertThat(plan.primaryReason()).contains("academic pressure");
    }

    @Test
    void neverReturnsMoreThanTwoFocusedMatches() {
        RoutingPlan plan = engine.route(classification(ConcernCategory.FINANCIAL, null), catalogue());

        assertThat(plan.primary().getCode()).isEqualTo("FINANCIAL_AID");
        assertThat(plan.secondary()).isNull();
        assertThat(plan.primary()).isNotNull();
    }

    @Test
    void rejectsAnUnknownCategory() {
        ConcernClassification invalid = new ConcernClassification(null, null, "FIND_SUPPORT", 0.5, List.of(),
                "GEMINI", "invalid");

        assertThatThrownBy(() -> engine.route(invalid, catalogue()))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void usesOnlyCatalogueRecords() {
        RoutingPlan plan = engine.route(classification(ConcernCategory.WELLBEING, null), catalogue());

        assertThat(plan.primary().getCode()).isEqualTo("STUDENT_WELLBEING");
        assertThat(catalogue()).extracting(Department::getCode).contains(plan.primary().getCode());
    }

    @Test
    void toleratesAnEmptyCatalogueWithAnEmptyPlan() {
        RoutingPlan plan = engine.route(classification(ConcernCategory.HEALTH, null), List.of());

        assertThat(plan.primary()).isNull();
    }
}
