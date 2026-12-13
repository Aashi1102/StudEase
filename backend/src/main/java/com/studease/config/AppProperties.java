package com.studease.config;

import java.util.Arrays;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "studease")
public class AppProperties {

    private final Gemini gemini = new Gemini();
    private final Demo demo = new Demo();
    private final Cors cors = new Cors();
    private final RateLimit rateLimit = new RateLimit();
    private final Retention retention = new Retention();
    private final Urgent urgent = new Urgent();

    public Gemini getGemini() {
        return gemini;
    }

    public Demo getDemo() {
        return demo;
    }

    public Cors getCors() {
        return cors;
    }

    public RateLimit getRateLimit() {
        return rateLimit;
    }

    public Retention getRetention() {
        return retention;
    }

    public Urgent getUrgent() {
        return urgent;
    }

    public static class Gemini {
        private String apiKey = "";
        private String model = "gemini-3.8-flash";
        private String baseUrl = "https://generativelanguage.googleapis.com";
        private long timeoutMs = 6000;
        private boolean enabled = true;

        public String getApiKey() {
            return apiKey;
        }

        public void setApiKey(String apiKey) {
            this.apiKey = apiKey;
        }

        public String getModel() {
            return model;
        }

        public void setModel(String model) {
            this.model = model;
        }

        public String getBaseUrl() {
            return baseUrl;
        }

        public void setBaseUrl(String baseUrl) {
            this.baseUrl = baseUrl;
        }

        public long getTimeoutMs() {
            return timeoutMs;
        }

        public void setTimeoutMs(long timeoutMs) {
            this.timeoutMs = timeoutMs;
        }

        public boolean isEnabled() {
            return enabled;
        }

        public void setEnabled(boolean enabled) {
            this.enabled = enabled;
        }

        public boolean isConfigured() {
            return enabled && apiKey != null && !apiKey.isBlank();
        }
    }

    public static class Demo {
        private String controlKey = "";

        public String getControlKey() {
            return controlKey;
        }

        public void setControlKey(String controlKey) {
            this.controlKey = controlKey;
        }
    }

    public static class Cors {
        private List<String> allowedOrigins = List.of("http://localhost:5173", "http://127.0.0.1:5173");

        public List<String> getAllowedOrigins() {
            return allowedOrigins;
        }

        public void setAllowedOrigins(String origins) {
            this.allowedOrigins = Arrays.stream(origins.split(","))
                    .map(String::trim)
                    .filter(value -> !value.isEmpty())
                    .toList();
        }

        public void setAllowedOrigins(List<String> allowedOrigins) {
            this.allowedOrigins = allowedOrigins;
        }
    }

    public static class RateLimit {
        private boolean enabled = true;
        private int triagePerMinute = 20;
        private int requestCreatePerMinute = 10;
        private int requestTrackPerMinute = 10;

        public boolean isEnabled() {
            return enabled;
        }

        public void setEnabled(boolean enabled) {
            this.enabled = enabled;
        }

        public int getTriagePerMinute() {
            return triagePerMinute;
        }

        public void setTriagePerMinute(int triagePerMinute) {
            this.triagePerMinute = triagePerMinute;
        }

        public int getRequestCreatePerMinute() {
            return requestCreatePerMinute;
        }

        public void setRequestCreatePerMinute(int requestCreatePerMinute) {
            this.requestCreatePerMinute = requestCreatePerMinute;
        }

        public int getRequestTrackPerMinute() {
            return requestTrackPerMinute;
        }

        public void setRequestTrackPerMinute(int requestTrackPerMinute) {
            this.requestTrackPerMinute = requestTrackPerMinute;
        }
    }

    public static class Retention {
        private int days = 180;

        public int getDays() {
            return days;
        }

        public void setDays(int days) {
            this.days = days;
        }
    }

    public static class Urgent {
        private String emergencyNumber = "112";
        private String crisisHelplineName = "Tele-MANAS (national mental health helpline)";
        private String crisisHelplineNumber = "14416";

        public String getEmergencyNumber() {
            return emergencyNumber;
        }

        public void setEmergencyNumber(String emergencyNumber) {
            this.emergencyNumber = emergencyNumber;
        }

        public String getCrisisHelplineName() {
            return crisisHelplineName;
        }

        public void setCrisisHelplineName(String crisisHelplineName) {
            this.crisisHelplineName = crisisHelplineName;
        }

        public String getCrisisHelplineNumber() {
            return crisisHelplineNumber;
        }

        public void setCrisisHelplineNumber(String crisisHelplineNumber) {
            this.crisisHelplineNumber = crisisHelplineNumber;
        }
    }
}
