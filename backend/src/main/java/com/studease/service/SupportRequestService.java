package com.studease.service;

import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.studease.dto.CreateRequestDto;
import com.studease.dto.CreatedRequestDto;
import com.studease.dto.DepartmentDto;
import com.studease.dto.StatusEventDto;
import com.studease.dto.TrackRequestDto;
import com.studease.dto.TrackedRequestDto;
import com.studease.entity.Department;
import com.studease.entity.RequestStatus;
import com.studease.entity.RequestStatusEvent;
import com.studease.entity.SupportRequest;
import com.studease.exception.ApiException;
import com.studease.repository.SupportRequestRepository;

@Service
public class SupportRequestService {

    private static final Logger log = LoggerFactory.getLogger(SupportRequestService.class);

    private final SupportRequestRepository repository;
    private final DepartmentService departmentService;
    private final RequestCredentials credentials;
    private final DemoAccessService demoAccessService;

    public SupportRequestService(SupportRequestRepository repository,
                                 DepartmentService departmentService,
                                 RequestCredentials credentials,
                                 DemoAccessService demoAccessService) {
        this.repository = repository;
        this.departmentService = departmentService;
        this.credentials = credentials;
        this.demoAccessService = demoAccessService;
    }

    @Transactional
    public CreatedRequestDto create(CreateRequestDto request, String demoKey) {
        Department department = departmentService.requireById(request.departmentId());
        boolean synthetic = demoAccessService.keyIsValid(demoKey);

        String requestId = credentials.newRequestId();
        String trackingCode = credentials.newTrackingCode();

        SupportRequest entity = new SupportRequest();
        entity.setRequestId(requestId);
        entity.setTrackingTokenHash(credentials.hash(trackingCode));
        entity.setAssignedDepartment(department);
        entity.setRequestCategory(request.category());
        entity.setStatus(RequestStatus.SUBMITTED);
        entity.setSynthetic(synthetic);
        Instant now = Instant.now();
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);

        RequestStatusEvent event = new RequestStatusEvent();
        event.setStatus(RequestStatus.SUBMITTED);
        event.setNote("Request created. No account or name was required.");
        event.setCreatedAt(now);
        entity.addStatusEvent(event);

        SupportRequest saved = repository.save(entity);
        log.info("Support request created requestId={} department={} synthetic={}",
                saved.getRequestId(), department.getCode(), synthetic);

        return new CreatedRequestDto(
                saved.getRequestId(),
                trackingCode,
                saved.getStatus().name(),
                saved.getStatus().getLabel(),
                DepartmentDto.from(department),
                department.getNextStep(),
                saved.getCreatedAt(),
                synthetic,
                timeline(saved),
                "Save both the Request ID and the tracking code. The code is shown only once and is needed to open the request.");
    }

    @Transactional(readOnly = true)
    public TrackedRequestDto track(TrackRequestDto request) {
        String requestId = request.requestId().trim().toUpperCase();
        SupportRequest entity = repository.findByRequestId(requestId)
                .filter(candidate -> credentials.matches(request.trackingCode().trim(), candidate.getTrackingTokenHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "We could not find a request with that ID and tracking code."));

        return toTrackedDto(entity);
    }

    @Transactional
    public TrackedRequestDto updateStatusForDemo(String requestId, RequestStatus status, String demoKey) {
        demoAccessService.requireValidKey(demoKey);
        SupportRequest entity = repository.findByRequestId(requestId.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "That request was not found."));
        if (!entity.isSynthetic()) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "Only requests created in presentation mode can be changed.");
        }

        RequestStatus previous = entity.getStatus();
        if (previous == status) {
            return toTrackedDto(entity);
        }

        Instant now = Instant.now();
        entity.setStatus(status);
        entity.setUpdatedAt(now);
        RequestStatusEvent event = new RequestStatusEvent();
        event.setStatus(status);
        event.setNote("Demonstration status change. This is not a real departmental response.");
        event.setCreatedAt(now);
        entity.addStatusEvent(event);

        log.info("Demonstration status change requestId={} from={} to={}",
                entity.getRequestId(), previous, status);
        return toTrackedDto(repository.save(entity));
    }

    @Transactional
    public int deleteOlderThan(Instant cutoff) {
        List<SupportRequest> expired = repository.findAll().stream()
                .filter(entity -> entity.getCreatedAt().isBefore(cutoff))
                .toList();
        repository.deleteAll(expired);
        return expired.size();
    }

    private TrackedRequestDto toTrackedDto(SupportRequest entity) {
        Department department = entity.getAssignedDepartment();
        return new TrackedRequestDto(
                entity.getRequestId(),
                entity.getStatus().name(),
                entity.getStatus().getLabel(),
                entity.getStatus().getStep(),
                RequestStatus.values().length,
                DepartmentDto.from(department),
                department.getNextStep(),
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                entity.isSynthetic(),
                timeline(entity),
                "Statuses are updated by university staff, except during a clearly labelled presentation demonstration.");
    }

    private List<StatusEventDto> timeline(SupportRequest entity) {
        return entity.getStatusEvents().stream()
                .map(event -> new StatusEventDto(
                        event.getStatus().name(),
                        event.getStatus().getLabel(),
                        event.getNote(),
                        event.getCreatedAt()))
                .toList();
    }
}
