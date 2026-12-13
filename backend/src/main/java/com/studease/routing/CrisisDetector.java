package com.studease.routing;

import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Component;

/**
 * Independent of the AI. It runs before classification so that the urgent-help
 * pathway can never depend on a model response.
 */
@Component
public class CrisisDetector {

    private static final List<String> PATTERNS = List.of(
            "kill myself", "killing myself", "suicide", "suicidal", "end my life", "end it all",
            "want to die", "wanna die", "no reason to live", "better off dead", "self harm",
            "self-harm", "hurt myself", "cut myself", "overdose", "took too many pills",
            "rape", "raped", "sexual assault", "molest", "being abused", "hits me", "hit me",
            "physically hurt me", "threatened me", "threatening me", "ragging", "ragged",
            "stalking", "stalker", "immediate danger", "in danger right now", "not safe");

    /**
     * @return a short reason when urgent help should replace normal routing
     */
    public String detect(String concernText, boolean immediateDangerFlag) {
        if (immediateDangerFlag) {
            return "You told us that you may be in immediate danger.";
        }
        if (concernText == null || concernText.isBlank()) {
            return null;
        }
        String text = concernText.toLowerCase(Locale.ROOT);
        for (String pattern : PATTERNS) {
            if (text.contains(pattern)) {
                return "Your words suggest you may need urgent help right now.";
            }
        }
        return null;
    }
}
