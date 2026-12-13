package com.studease.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.studease.dto.DemoStatusUpdateDto;
import com.studease.dto.TrackedRequestDto;
import com.studease.service.SupportRequestService;

import jakarta.validation.Valid;

/**
 * Presentation-only status trigger. It needs the operator key, it is disabled
 * when no key is configured, and it refuses requests that are not synthetic.
 */
@RestController
@RequestMapping("/api/v1/demo/requests")
public class DemoController {

    private final SupportRequestService supportRequestService;

    public DemoController(SupportRequestService supportRequestService) {
        this.supportRequestService = supportRequestService;
    }

    @PatchMapping(value = "/{requestId}/status", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<TrackedRequestDto> changeStatus(
            @PathVariable String requestId,
            @Valid @RequestBody DemoStatusUpdateDto update,
            @RequestHeader(value = "X-Demo-Key", required = false) String demoKey) {
        TrackedRequestDto result = supportRequestService.updateStatusForDemo(requestId, update.status(), demoKey);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(result);
    }
}
