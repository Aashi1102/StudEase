package com.studease.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studease.dto.TriageRequestDto;
import com.studease.dto.TriageResponseDto;
import com.studease.service.TriageService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1")
public class TriageController {

    private final TriageService triageService;

    public TriageController(TriageService triageService) {
        this.triageService = triageService;
    }

    @PostMapping(value = "/triage", consumes = MediaType.APPLICATION_JSON_VALUE)
    public TriageResponseDto triage(@Valid @RequestBody TriageRequestDto request) {
        return triageService.triage(request);
    }
}
