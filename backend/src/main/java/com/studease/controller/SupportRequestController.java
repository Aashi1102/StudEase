package com.studease.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studease.dto.CreateRequestDto;
import com.studease.dto.CreatedRequestDto;
import com.studease.dto.TrackRequestDto;
import com.studease.dto.TrackedRequestDto;
import com.studease.service.SupportRequestService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/requests")
public class SupportRequestController {

    private final SupportRequestService supportRequestService;

    public SupportRequestController(SupportRequestService supportRequestService) {
        this.supportRequestService = supportRequestService;
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<CreatedRequestDto> create(
            @Valid @RequestBody CreateRequestDto request,
            @RequestHeader(value = "X-Demo-Key", required = false) String demoKey) {
        CreatedRequestDto created = supportRequestService.create(request, demoKey);
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.PRAGMA, "no-cache")
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(created);
    }

    @PostMapping(value = "/track", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<TrackedRequestDto> track(@Valid @RequestBody TrackRequestDto request) {
        TrackedRequestDto tracked = supportRequestService.track(request);
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(tracked);
    }
}
