package com.civicsolve.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "problems")
public class ProblemEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, length = 60)
    private String category;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "photo_url", nullable = false, columnDefinition = "TEXT")
    private String photoUrl;

    @Column(name = "photo_public_id", length = 255)
    private String photoPublicId;

    @Column(name = "photo_original_name", length = 255)
    private String photoOriginalName;

    @Column(name = "photo_mime_type", length = 100)
    private String photoMimeType;

    @Column(name = "photo_size_bytes")
    private Long photoSizeBytes;

    @Column(name = "location_lat", nullable = false)
    private double locationLat;

    @Column(name = "location_lng", nullable = false)
    private double locationLng;

    @Column(name = "area_name", nullable = false, length = 150)
    private String areaName;

    @Column(name = "people_affected", nullable = false)
    private int peopleAffected;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(name = "reject_reason", length = 120)
    private String rejectReason;

    @Column(name = "citizen_id", nullable = false, length = 64)
    private String citizenId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    @Column(name = "verified_by", length = 64)
    private String verifiedBy;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public String getPhotoPublicId() { return photoPublicId; }
    public void setPhotoPublicId(String photoPublicId) { this.photoPublicId = photoPublicId; }

    public String getPhotoOriginalName() { return photoOriginalName; }
    public void setPhotoOriginalName(String photoOriginalName) { this.photoOriginalName = photoOriginalName; }

    public String getPhotoMimeType() { return photoMimeType; }
    public void setPhotoMimeType(String photoMimeType) { this.photoMimeType = photoMimeType; }

    public Long getPhotoSizeBytes() { return photoSizeBytes; }
    public void setPhotoSizeBytes(Long photoSizeBytes) { this.photoSizeBytes = photoSizeBytes; }

    public double getLocationLat() { return locationLat; }
    public void setLocationLat(double locationLat) { this.locationLat = locationLat; }

    public double getLocationLng() { return locationLng; }
    public void setLocationLng(double locationLng) { this.locationLng = locationLng; }

    public String getAreaName() { return areaName; }
    public void setAreaName(String areaName) { this.areaName = areaName; }

    public int getPeopleAffected() { return peopleAffected; }
    public void setPeopleAffected(int peopleAffected) { this.peopleAffected = peopleAffected; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getRejectReason() { return rejectReason; }
    public void setRejectReason(String rejectReason) { this.rejectReason = rejectReason; }

    public String getCitizenId() { return citizenId; }
    public void setCitizenId(String citizenId) { this.citizenId = citizenId; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }

    public String getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(String verifiedBy) { this.verifiedBy = verifiedBy; }
}
