package com.studease.service;

import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.studease.ai.AiClassificationException;
import com.studease.ai.ConcernClassification;
import com.studease.ai.ConcernClassifier;
import com.studease.ai.GeminiConcernClassifier;
import com.studease.ai.KeywordConcernClassifier;
import com.studease.config.AppProperties;
import com.studease.dto.ClassificationDto;
import com.studease.dto.DepartmentDto;
import com.studease.dto.RecommendationDto;
import com.studease.dto.RoutingDto;
import com.studease.dto.TriageMetaDto;
import com.studease.dto.TriageRequestDto;
import com.studease.dto.TriageResponseDto;
import com.studease.dto.UrgentGuidanceDto;
import com.studease.entity.Department;
import com.studease.exception.ApiException;
import com.studease.routing.CrisisDetector;
import com.studease.routing.RoutingEngine;
import com.studease.routing.RoutingPlan;

import org.springframework.http.HttpStatus;

@Service
public class TriageService {

    private static final Logger log = LoggerFactory.getLogger(TriageService.class);

    private final DepartmentService departmentService;
    private final GeminiConcernClassifier geminiClassifier;
    private final KeywordConcernClassifier fallbackClassifier;
    private final CrisisDetector crisisDetector;
    private final RoutingEngine routingEngine;
    private final AppProperties properties;

    public TriageService(DepartmentService departmentService,
                         GeminiConcernClassifier geminiClassifier,
                         KeywordConcernClassifier fallbackClassifier,
                         CrisisDetector crisisDetector,
                         RoutingEngine routingEngine,
                         AppProperties properties) {
        this.departmentService = departmentService;
        this.geminiClassifier = geminiClassifier;
        this.fallbackClassifier = fallbackClassifier;
        this.crisisDetector = crisisDetector;
        this.routingEngine = routingEngine;
        this.properties = properties;
    }

    @Transactional(readOnly = true)
    public TriageResponseDto triage(TriageRequestDto request) {
        boolean hasText = request.concernText() != null && !request.concernText().isBlank();
        if (!hasText && request.primaryConcern() == null && !request.immediateDanger()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Choose a card or describe what is going on so we can find the right support.");
        }
        if (request.primaryConcern() != null && !isCardAllowed(request)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "That check-in card is not available.");
        }

        String crisisReason = crisisDetector.detect(request.concernText(), request.immediateDanger());
        if (crisisReason != null) {
            log.info("Urgent override used (immediateDanger={}, textProvided={})",
                    request.immediateDanger(), hasText);
            return urgentResponse(crisisReason);
        }

        ConcernClassification classification = classify(request, hasText);
        RoutingPlan plan = routingEngine.route(classification, departmentService.activeCatalogue());
        RoutingDto routing = toRoutingDto(plan);

        log.info("Triaged category={} source={} primaryDepartment={} confidence={}",
                classification.category(), classification.source(),
                plan.primary() == null ? "-" : plan.primary().getCode(), classification.confidence());

        return new TriageResponseDto(toDto(classification), routing, null, meta(classification));
    }

    private boolean isCardAllowed(TriageRequestDto request) {
        return request.primaryConcern() != null;
    }

    private ConcernClassification classify(TriageRequestDto request, boolean hasText) {
        if (!hasText) {
            return fallbackClassifier.classify(null, request.primaryConcern(), request.intensity());
        }
        try {
            ConcernClassification result = geminiClassifier.classify(request.concernText(),
                    request.primaryConcern(), request.intensity());
            if (request.primaryConcern() != null
                    && result.confidence() < 0.45
                    && result.category() != request.primaryConcern()) {
                ConcernClassification fallback = fallbackClassifier.classify(request.concernText(),
                        request.primaryConcern(), request.intensity());
                return fallback;
            }
            return result;
        } catch (RuntimeException e) {
            log.warn("Gemini classification unavailable ({}); using deterministic fallback",
                    e.getClass().getSimpleName());
            return fallbackClassifier.classify(request.concernText(), request.primaryConcern(), request.intensity());
        }
    }

    private RoutingDto toRoutingDto(RoutingPlan plan) {
        List<RecommendationDto> recommendations = new ArrayList<>();
        recommendations.add(new RecommendationDto(DepartmentDto.from(plan.primary()),
                RecommendationDto.PRIMARY, plan.primaryReason()));
        if (plan.secondary() != null) {
            recommendations.add(new RecommendationDto(DepartmentDto.from(plan.secondary()),
                    RecommendationDto.SECONDARY, plan.secondaryReason()));
        }
        RecommendationDto bridge = plan.bridge() == null ? null
                : new RecommendationDto(DepartmentDto.from(plan.bridge()),
                RecommendationDto.BRIDGE, plan.bridgeReason());
        List<DepartmentDto> others = plan.remaining().stream().map(DepartmentDto::from).toList();
        return new RoutingDto(recommendations, bridge, others, plan.notice());
    }

    private TriageResponseDto urgentResponse(String reason) {
        Department emergency;
        try {
            emergency = departmentService.requireByCode("EMERGENCY_SUPPORT");
        } catch (ApiException e) {
            emergency = null;
        }
        AppProperties.Urgent urgentSettings = properties.getUrgent();

        List<String> steps = List.of(
                "If you are in immediate danger, call " + urgentSettings.getEmergencyNumber()
                        + " (emergency services) now, or go to the nearest emergency department.",
                "Tell someone nearby that you need help and stay with them until support arrives.",
                "Contact Emergency Support Services on campus. Their card shows the verified steps once the university confirms them.",
                "If you prefer to talk to a trained listener, call " + urgentSettings.getCrisisHelplineName()
                        + " on " + urgentSettings.getCrisisHelplineNumber() + ".");

        UrgentGuidanceDto guidance = new UrgentGuidanceDto(
                "Your safety comes first",
                reason,
                steps,
                urgentSettings.getEmergencyNumber(),
                urgentSettings.getCrisisHelplineName(),
                urgentSettings.getCrisisHelplineNumber(),
                emergency == null ? null : DepartmentDto.from(emergency),
                "StudEase cannot send help to you and is not an emergency service. "
                        + "Campus contact details are demonstration data until the university verifies them.");

        ClassificationDto classification = new ClassificationDto(
                "SAFETY", "Immediate safety", null, null, "URGENT", 1.0,
                List.of(), "URGENT_OVERRIDE",
                "StudEase skipped the normal AI and routing steps because of a safety signal.");
        RoutingDto routing = new RoutingDto(List.of(), null, List.of(),
                "Normal department recommendations are paused for your safety.");
        return new TriageResponseDto(classification, routing, guidance,
                new TriageMetaDto("URGENT_OVERRIDE", properties.getGemini().isConfigured(),
                        disclaimer()));
    }

    private ClassificationDto toDto(ConcernClassification classification) {
        return new ClassificationDto(
                classification.category().name(),
                classification.category().getLabel(),
                classification.secondaryCategory() == null ? null : classification.secondaryCategory().name(),
                classification.secondaryCategory() == null ? null : classification.secondaryCategory().getLabel(),
                classification.intent(),
                classification.confidence(),
                classification.tags(),
                classification.source(),
                classification.explanation());
    }

    private TriageMetaDto meta(ConcernClassification classification) {
        return new TriageMetaDto(classification.source(), properties.getGemini().isConfigured(), disclaimer());
    }

    private String disclaimer() {
        return "StudEase helps you find a department. It does not diagnose, treat or decide if your "
                + "situation is serious enough. Department details are demonstration data until verified.";
    }
}
