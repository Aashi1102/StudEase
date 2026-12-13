package com.studease.entity;

import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "departments")
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String code;

    @Column(nullable = false, length = 120)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ConcernCategory category;

    @Column(name = "short_description", nullable = false, length = 400)
    private String shortDescription;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "department_services", joinColumns = @JoinColumn(name = "department_id"))
    @Column(name = "service", nullable = false, length = 160)
    private List<String> services = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "department_tags", joinColumns = @JoinColumn(name = "department_id"))
    @Column(name = "tag", nullable = false, length = 40)
    private List<String> tags = new ArrayList<>();

    @Column(name = "contact_email", length = 160)
    private String contactEmail;

    @Column(name = "contact_phone", length = 40)
    private String contactPhone;

    @Column(name = "operating_hours", nullable = false, length = 160)
    private String operatingHours;

    @Column(name = "waiting_time", nullable = false, length = 120)
    private String waitingTime;

    @Column(name = "cost", nullable = false, length = 120)
    private String cost;

    @Column(name = "confidentiality_policy", nullable = false, length = 500)
    private String confidentialityPolicy;

    @Column(name = "first_ten_minutes", nullable = false, length = 600)
    private String firstTenMinutes;

    @Column(name = "next_step", nullable = false, length = 300)
    private String nextStep;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status", nullable = false, length = 20)
    private VerificationStatus verificationStatus;

    @Column(nullable = false)
    private boolean active;

    @Column(name = "zero_wait_bridge", nullable = false)
    private boolean zeroWaitBridge;

    @Column(name = "display_order", nullable = false)
    private int displayOrder;

    @Column(name = "keywords", nullable = false, length = 400)
    private String keywords;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public ConcernCategory getCategory() {
        return category;
    }

    public void setCategory(ConcernCategory category) {
        this.category = category;
    }

    public String getShortDescription() {
        return shortDescription;
    }

    public void setShortDescription(String shortDescription) {
        this.shortDescription = shortDescription;
    }

    public List<String> getServices() {
        return services;
    }

    public void setServices(List<String> services) {
        this.services = services;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public String getContactPhone() {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }

    public String getOperatingHours() {
        return operatingHours;
    }

    public void setOperatingHours(String operatingHours) {
        this.operatingHours = operatingHours;
    }

    public String getWaitingTime() {
        return waitingTime;
    }

    public void setWaitingTime(String waitingTime) {
        this.waitingTime = waitingTime;
    }

    public String getCost() {
        return cost;
    }

    public void setCost(String cost) {
        this.cost = cost;
    }

    public String getConfidentialityPolicy() {
        return confidentialityPolicy;
    }

    public void setConfidentialityPolicy(String confidentialityPolicy) {
        this.confidentialityPolicy = confidentialityPolicy;
    }

    public String getFirstTenMinutes() {
        return firstTenMinutes;
    }

    public void setFirstTenMinutes(String firstTenMinutes) {
        this.firstTenMinutes = firstTenMinutes;
    }

    public String getNextStep() {
        return nextStep;
    }

    public void setNextStep(String nextStep) {
        this.nextStep = nextStep;
    }

    public VerificationStatus getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(VerificationStatus verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public boolean isZeroWaitBridge() {
        return zeroWaitBridge;
    }

    public void setZeroWaitBridge(boolean zeroWaitBridge) {
        this.zeroWaitBridge = zeroWaitBridge;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = displayOrder;
    }

    public String getKeywords() {
        return keywords;
    }

    public void setKeywords(String keywords) {
        this.keywords = keywords;
    }
}
