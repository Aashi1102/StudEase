package com.studease.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.studease.ai.AiClassificationException;
import com.studease.ai.GeminiConcernClassifier;
import com.studease.ai.KeywordConcernClassifier;
import com.studease.config.AppProperties;
import com.studease.dto.TriageRequestDto;
import com.studease.dto.TriageResponseDto;
import com.studease.entity.ConcernCategory;
import com.studease.entity.Department;
import com.studease.entity.VerificationStatus;
import com.studease.routing.CrisisDetector;
import com.studease.routing.RoutingEngine;

class TriageServiceTest {

    private DepartmentService departmentService;
    private GeminiConcernClassifier gemini;
    private TriageService service;

    @BeforeEach
    void setUp() {
        departmentService = mock(DepartmentService.class);
        gemini = mock(GeminiConcernClassifier.class);

        Department academic = department(1L, "ACADEMIC_COUNSELLING", ConcernCategory.ACADEMIC_STRESS, false);
        Department wellbeing = department(2L, "STUDENT_WELLBEING", ConcernCategory.WELLBEING, true);
        Department emergency = department(3L, "EMERGENCY_SUPPORT", ConcernCategory.HEALTH, true);
        Department mentoring = department(4L, "FACULTY_MENTORING", ConcernCategory.ACADEMIC_STRESS, true);
        when(departmentService.activeCatalogue()).thenReturn(List.of(academic, wellbeing, mentoring));
        when(departmentService.requireByCode("EMERGENCY_SUPPORT")).thenReturn(emergency);

        AppProperties properties = new AppProperties();
        service = new TriageService(departmentService, gemini, new KeywordConcernClassifier(),
                new CrisisDetector(), new RoutingEngine(), properties);
    }

    private Department department(Long id, String code, ConcernCategory category, boolean bridge) {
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
        department.setDisplayOrder(id.intValue());
        department.setKeywords("keywords");
        return department;
    }

    @Test
    void fallsBackWhenGeminiFails() {
        when(gemini.classify(anyString(), any(), any()))
                .thenThrow(new AiClassificationException("Gemini call failed"));

        TriageResponseDto response = service.triage(new TriageRequestDto(ConcernCategory.ACADEMIC_STRESS,
                "I am behind on assignments and cannot sleep", 4, false));

        assertThat(response.classification().source()).isEqualTo("KEYWORD_FALLBACK");
        assertThat(response.classification().category()).isEqualTo("ACADEMIC_STRESS");
        assertThat(response.routing().recommendations()).hasSize(2);
        assertThat(response.routing().bridge()).isNotNull();
        assertThat(response.meta().aiConfigured()).isFalse();
    }

    @Test
    void urgentOverrideRunsBeforeClassification() {
        TriageResponseDto response = service.triage(new TriageRequestDto(null,
                "I want to end my life", null, false));

        assertThat(response.urgent()).isNotNull();
        assertThat(response.routing().recommendations()).isEmpty();
        assertThat(response.classification().source()).isEqualTo("URGENT_OVERRIDE");
        assertThat(response.urgent().urgentDepartment().code()).isEqualTo("EMERGENCY_SUPPORT");
        verify(gemini, never()).classify(anyString(), any(), any());
    }

    @Test
    void immediateDangerAloneIsEnoughToGetUrgentHelp() {
        TriageResponseDto response = service.triage(new TriageRequestDto(null, null, null, true));

        assertThat(response.urgent()).isNotNull();
        assertThat(response.classification().category()).isEqualTo("SAFETY");
        assertThat(response.routing().recommendations()).isEmpty();
    }

    @Test
    void immediateDangerFlagAlsoSkipsRouting() {
        TriageResponseDto response = service.triage(new TriageRequestDto(ConcernCategory.WELLBEING,
                "I need to talk to someone", 2, true));

        assertThat(response.urgent()).isNotNull();
        assertThat(response.urgent().steps()).isNotEmpty();
        assertThat(response.classification().category()).isEqualTo("SAFETY");
    }

    @Test
    void rejectsAnEmptyCheckIn() {
        org.assertj.core.api.Assertions.assertThatThrownBy(
                () -> service.triage(new TriageRequestDto(null, "   ", null, false)))
                .isInstanceOf(com.studease.exception.ApiException.class);
    }

    @Test
    void cardOnlyCheckInDoesNotCallGemini() {
        TriageResponseDto response = service.triage(new TriageRequestDto(ConcernCategory.WELLBEING, null, 3, false));

        assertThat(response.classification().source()).isEqualTo("KEYWORD_FALLBACK");
        assertThat(response.classification().category()).isEqualTo("WELLBEING");
        verify(gemini, never()).classify(any(), any(), any());
    }
}
