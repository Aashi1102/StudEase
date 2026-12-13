package com.studease.repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.studease.entity.SupportRequest;

public interface SupportRequestRepository extends JpaRepository<SupportRequest, UUID> {

    Optional<SupportRequest> findByRequestId(String requestId);

    boolean existsByRequestId(String requestId);

    long countByCreatedAtBefore(Instant cutoff);
}
