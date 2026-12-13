package com.studease.ai;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.studease.entity.ConcernCategory;

/**
 * Deterministic, offline classifier. It is used when Gemini is not configured
 * or returns something that fails validation. It never guesses a department;
 * it only returns a category.
 */
@Component
public class KeywordConcernClassifier implements ConcernClassifier {

    private static final Map<ConcernCategory, List<String>> KEYWORDS = Map.of(
            ConcernCategory.ACADEMIC_STRESS, List.of(
                    "assignment", "deadline", "exam", "grades", "grade", "study", "studies",
                    "concentrate", "concentration", "submission", "coursework", "thesis", "lecture",
                    "academic", "semester", "backlog", "quiz", "marks", "overwhelmed by work"),
            ConcernCategory.WELLBEING, List.of(
                    "anxious", "anxiety", "depressed", "depression", "lonely", "loneliness", "panic",
                    "overwhelmed", "burnt out", "burnout", "hopeless", "unmotivated", "stress", "stressed",
                    "mental health", "counselling", "counseling", "cry", "crying", "sleep", "insomnia",
                    "nightmare", "emotionally"),
            ConcernCategory.FINANCIAL, List.of(
                    "fees", "fee", "money", "scholarship", "loan", "tuition", "afford", "financial",
                    "installment", "instalment", "bursary", "part time job", "debts", "expenses"),
            ConcernCategory.ACCOMMODATION, List.of(
                    "hostel", "roommate", "room mate", "warden", "accommodation", "dorm", "dormitory",
                    "rent", "pg", "mess food", "mess", "housing", "shifting"),
            ConcernCategory.PERSONAL, List.of(
                    "family", "parents", "relationship", "breakup", "break up", "friendship", "grief",
                    "loss", "home sickness", "homesick", "identity", "abuse", "conflict", "lonely at home"),
            ConcernCategory.HEALTH, List.of(
                    "sick", "illness", "fever", "pain", "doctor", "medical", "medicine", "medication",
                    "hospital", "injury", "clinic", "migraine", "allergy", "pregnant", "health"),
            ConcernCategory.CAREER, List.of(
                    "internship", "placement", "job", "resume", "cv", "interview", "career", "hiring",
                    "aptitude", "company", "recruiter", "network"));

    @Override
    public String name() {
        return "keyword";
    }

    @Override
    public ConcernClassification classify(String concernText, ConcernCategory selectedCard, Integer intensity) {
        String text = concernText == null ? "" : concernText.toLowerCase(Locale.ROOT);
        Map<ConcernCategory, Integer> scores = new EnumMap<>(ConcernCategory.class);
        Map<ConcernCategory, Set<String>> matches = new EnumMap<>(ConcernCategory.class);

        for (Map.Entry<ConcernCategory, List<String>> entry : KEYWORDS.entrySet()) {
            for (String keyword : entry.getValue()) {
                if (text.contains(keyword)) {
                    scores.merge(entry.getKey(), keyword.contains(" ") ? 2 : 1, Integer::sum);
                    matches.computeIfAbsent(entry.getKey(), key -> new LinkedHashSet<>())
                            .add(keyword.replace(" ", "_"));
                }
            }
        }

        ConcernCategory primary;
        if (selectedCard != null && (scores.isEmpty() || score(scores, selectedCard) > 0)) {
            primary = selectedCard;
        } else if (!scores.isEmpty()) {
            primary = highest(scores, null);
        } else if (selectedCard != null) {
            primary = selectedCard;
        } else {
            primary = ConcernCategory.OTHER;
        }

        if (scores.isEmpty() && text.isBlank()) {
            return new ConcernClassification(
                    primary,
                    null,
                    "FIND_SUPPORT",
                    selectedCard != null ? 0.4d : 0.25d,
                    List.of(),
                    ConcernClassification.SOURCE_FALLBACK,
                    selectedCard != null
                            ? "You selected the card \"" + primary.getLabel() + "\", so no text analysis was needed."
                            : "No words to analyse yet, so the general support route is shown.");
        }

        int primaryScore = score(scores, primary);
        ConcernCategory secondary = null;
        int secondScore = 0;
        for (Map.Entry<ConcernCategory, Integer> entry : scores.entrySet()) {
            if (entry.getKey() != primary && entry.getValue() > secondScore) {
                secondary = entry.getKey();
                secondScore = entry.getValue();
            }
        }

        List<String> tags = new ArrayList<>();
        matches.getOrDefault(primary, Set.of()).stream().limit(5).forEach(tags::add);

        double confidence = Math.min(0.85d, 0.4d + 0.1d * primaryScore);
        if (selectedCard != null && selectedCard == primary) {
            confidence = Math.min(0.9d, confidence + 0.1d);
        }

        String explanation = primaryScore > 0
                ? "Matched support keywords in your words: " + String.join(", ", tags) + "."
                : "No strong keyword match, so your selected card decided the route.";

        return new ConcernClassification(
                primary,
                secondary,
                "FIND_SUPPORT",
                Math.round(confidence * 100.0d) / 100.0d,
                tags,
                ConcernClassification.SOURCE_FALLBACK,
                explanation);
    }

    private static int score(Map<ConcernCategory, Integer> scores, ConcernCategory category) {
        return scores.getOrDefault(category, 0);
    }

    private static ConcernCategory highest(Map<ConcernCategory, Integer> scores, ConcernCategory exclude) {
        ConcernCategory best = null;
        int bestScore = 0;
        for (Map.Entry<ConcernCategory, Integer> entry : scores.entrySet()) {
            if (entry.getKey() == exclude) {
                continue;
            }
            if (entry.getValue() > bestScore) {
                best = entry.getKey();
                bestScore = entry.getValue();
            }
        }
        return best == null ? ConcernCategory.OTHER : best;
    }
}
