package com.studease;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest(properties = "studease.demo.control-key=test-presenter-key")
@AutoConfigureMockMvc
class StudEaseApiIntegrationTest {

    private static final String DEMO_KEY = "test-presenter-key";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void servesTheFullTwelveDepartmentCatalogue() throws Exception {
        mockMvc.perform(get("/api/v1/departments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(12)))
                .andExpect(jsonPath("$.items[0].name").value("Academic Counselling"))
                .andExpect(jsonPath("$.items[0].verificationStatus").value("ILLUSTRATIVE"))
                .andExpect(jsonPath("$.notice", containsString("demonstration data")));
    }

    @Test
    void returnsOneDepartmentByIdAndA404ForUnknownIds() throws Exception {
        mockMvc.perform(get("/api/v1/departments/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstTenMinutes", notNullValue()));

        mockMvc.perform(get("/api/v1/departments/99999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("not in the catalogue")));
    }

    @Test
    void triagesTheDemonstrationConcernIntoTwoRecommendations() throws Exception {
        mockMvc.perform(post("/api/v1/triage")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"primaryConcern":"ACADEMIC_STRESS",
                                 "concernText":"I am falling behind on two assignments and I am struggling to sleep.",
                                 "intensity":4,"immediateDanger":false}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.classification.category").value("ACADEMIC_STRESS"))
                .andExpect(jsonPath("$.classification.secondaryCategory").value("WELLBEING"))
                .andExpect(jsonPath("$.routing.recommendations", hasSize(2)))
                .andExpect(jsonPath("$.routing.recommendations[0].department.name").value("Academic Counselling"))
                .andExpect(jsonPath("$.routing.recommendations[1].department.name").value("Student Wellbeing Services"))
                .andExpect(jsonPath("$.routing.bridge.department.name").value("Faculty Mentoring"))
                .andExpect(jsonPath("$.urgent").value(nullValue()));
    }

    @Test
    void urgentHelpBypassesRecommendations() throws Exception {
        mockMvc.perform(post("/api/v1/triage")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"concernText\":\"I want to die\",\"immediateDanger\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.urgent.title").value("Your safety comes first"))
                .andExpect(jsonPath("$.urgent.emergencyNumber").value("112"))
                .andExpect(jsonPath("$.routing.recommendations", hasSize(0)))
                .andExpect(jsonPath("$.urgent.urgentDepartment.name").value("Emergency Support Services"));
    }

    @Test
    void immediateDangerAloneReturnsUrgentGuidance() throws Exception {
        mockMvc.perform(post("/api/v1/triage")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"immediateDanger\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.urgent.title").value("Your safety comes first"))
                .andExpect(jsonPath("$.routing.recommendations", hasSize(0)));
    }

    @Test
    void validatesCheckInInput() throws Exception {
        mockMvc.perform(post("/api/v1/triage")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"intensity\":9}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("intensity"));

        mockMvc.perform(post("/api/v1/triage")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"concernText\":\"   \"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createsAndTracksARequestWithTheRightCredentialOnly() throws Exception {
        MvcResult created = mockMvc.perform(post("/api/v1/requests")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"departmentId\":1,\"category\":\"ACADEMIC_STRESS\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", containsString("no-store")))
                .andExpect(jsonPath("$.requestId", containsString("CC-")))
                .andExpect(jsonPath("$.trackingCode", notNullValue()))
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andReturn();

        JsonNode body = objectMapper.readTree(created.getResponse().getContentAsString());
        String requestId = body.get("requestId").asText();
        String trackingCode = body.get("trackingCode").asText();

        mockMvc.perform(post("/api/v1/requests/track")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"requestId\":\"" + requestId + "\",\"trackingCode\":\"" + trackingCode + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.requestId").value(requestId))
                .andExpect(jsonPath("$.timeline", hasSize(1)));

        mockMvc.perform(post("/api/v1/requests/track")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"requestId\":\"" + requestId + "\",\"trackingCode\":\"not-the-right-code-123\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("could not find")));
    }

    @Test
    void rejectsMalformedRequestIds() throws Exception {
        mockMvc.perform(post("/api/v1/requests/track")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"requestId\":\"4821\",\"trackingCode\":\"aaaaaaaaaaaaaaaaaaaa\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("requestId"));
    }

    @Test
    void demonstrationStatusWorksOnlyForSyntheticRequests() throws Exception {
        MvcResult demo = mockMvc.perform(post("/api/v1/requests")
                        .header("X-Demo-Key", DEMO_KEY)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"departmentId\":2,\"category\":\"WELLBEING\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.demonstration").value(true))
                .andReturn();
        String requestId = objectMapper.readTree(demo.getResponse().getContentAsString())
                .get("requestId").asText();

        mockMvc.perform(patch("/api/v1/demo/requests/" + requestId + "/status")
                        .header("X-Demo-Key", DEMO_KEY)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"RECEIVED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RECEIVED"))
                .andExpect(jsonPath("$.demonstration").value(true));

        MvcResult normal = mockMvc.perform(post("/api/v1/requests")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"departmentId\":2,\"category\":\"WELLBEING\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.demonstration").value(false))
                .andReturn();
        String normalId = objectMapper.readTree(normal.getResponse().getContentAsString())
                .get("requestId").asText();

        mockMvc.perform(patch("/api/v1/demo/requests/" + normalId + "/status")
                        .header("X-Demo-Key", DEMO_KEY)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"RESOLVED\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void rejectsAnInvalidPresenterKey() throws Exception {
        MvcResult created = mockMvc.perform(post("/api/v1/requests")
                        .header("X-Demo-Key", DEMO_KEY)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"departmentId\":1,\"category\":\"ACADEMIC_STRESS\"}"))
                .andReturn();
        String requestId = objectMapper.readTree(created.getResponse().getContentAsString())
                .get("requestId").asText();

        mockMvc.perform(patch("/api/v1/demo/requests/" + requestId + "/status")
                        .header("X-Demo-Key", "wrong-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"RESOLVED\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void sendsSecurityHeadersAndRestrictsCors() throws Exception {
        mockMvc.perform(get("/api/v1/departments"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Security-Policy", containsString("frame-ancestors 'none'")))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"));

        mockMvc.perform(options("/api/v1/triage")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));

        mockMvc.perform(options("/api/v1/triage")
                        .header("Origin", "https://evil.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    void rejectsOversizedBodies() throws Exception {
        String hugeText = "a".repeat(40_000);
        mockMvc.perform(post("/api/v1/triage")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"concernText\":\"" + hugeText + "\"}"))
                .andExpect(status().isPayloadTooLarge());
    }

    @Test
    void rejectsNonJsonContent() throws Exception {
        mockMvc.perform(post("/api/v1/triage")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("hello"))
                .andExpect(status().isUnsupportedMediaType());
    }
}
