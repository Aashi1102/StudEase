package com.studease.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.studease.config.AppProperties;

/**
 * Requests hold only routing metadata, but they are still deleted after the
 * configured retention window.
 */
@Service
public class RetentionService {

    private static final Logger log = LoggerFactory.getLogger(RetentionService.class);

    private final SupportRequestService supportRequestService;
    private final AppProperties properties;

    public RetentionService(SupportRequestService supportRequestService, AppProperties properties) {
        this.supportRequestService = supportRequestService;
        this.properties = properties;
    }

    @Scheduled(cron = "0 30 3 * * *")
    public void purgeExpiredRequests() {
        int days = properties.getRetention().getDays();
        Instant cutoff = Instant.now().minus(days, ChronoUnit.DAYS);
        int deleted = supportRequestService.deleteOlderThan(cutoff);
        if (deleted > 0) {
            log.info("Retention policy removed {} request(s) older than {} days", deleted, days);
        }
    }
}
