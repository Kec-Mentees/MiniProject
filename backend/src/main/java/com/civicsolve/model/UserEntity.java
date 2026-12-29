package com.civicsolve.model;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class UserEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified = true;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(nullable = false, unique = true, length = 10)
    private String phone;

    @Column(nullable = false, length = 20)
    private String role;

    @Column(length = 50)
    private String department;

    @Column(name = "company_name", length = 120)
    private String companyName;

    @Column(name = "college_name", length = 120)
    private String collegeName;

    @Column(name = "college_verification_status", nullable = false, length = 20)
    private String collegeVerificationStatus = "not_required";

    @Column(name = "college_request_name", length = 120)
    private String collegeRequestName;

    @Column(name = "college_request_email", length = 254)
    private String collegeRequestEmail;

    @Column(name = "profile_photo_url", length = 2048)
    private String profilePhotoUrl;

    @Column(name = "profile_photo_public_id", length = 255)
    private String profilePhotoPublicId;

    @Column(name = "profile_photo_original_name", length = 255)
    private String profilePhotoOriginalName;

    @Column(name = "profile_photo_mime_type", length = 100)
    private String profilePhotoMimeType;

    @Column(name = "profile_photo_size_bytes")
    private Long profilePhotoSizeBytes;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "industry_fields", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "category", nullable = false, length = 60)
    private List<String> industryFields = new ArrayList<>();

    @Column(nullable = false)
    private boolean removed = false;

    @Column(name = "removed_at")
    private Instant removedAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }

    public String getCollegeVerificationStatus() { return collegeVerificationStatus; }
    public void setCollegeVerificationStatus(String collegeVerificationStatus) {
        this.collegeVerificationStatus = collegeVerificationStatus;
    }

    public String getCollegeRequestName() { return collegeRequestName; }
    public void setCollegeRequestName(String collegeRequestName) { this.collegeRequestName = collegeRequestName; }

    public String getCollegeRequestEmail() { return collegeRequestEmail; }
    public void setCollegeRequestEmail(String collegeRequestEmail) { this.collegeRequestEmail = collegeRequestEmail; }

    public String getProfilePhotoUrl() { return profilePhotoUrl; }
    public void setProfilePhotoUrl(String profilePhotoUrl) { this.profilePhotoUrl = profilePhotoUrl; }

    public String getProfilePhotoPublicId() { return profilePhotoPublicId; }
    public void setProfilePhotoPublicId(String profilePhotoPublicId) { this.profilePhotoPublicId = profilePhotoPublicId; }

    public String getProfilePhotoOriginalName() { return profilePhotoOriginalName; }
    public void setProfilePhotoOriginalName(String profilePhotoOriginalName) { this.profilePhotoOriginalName = profilePhotoOriginalName; }

    public String getProfilePhotoMimeType() { return profilePhotoMimeType; }
    public void setProfilePhotoMimeType(String profilePhotoMimeType) { this.profilePhotoMimeType = profilePhotoMimeType; }

    public Long getProfilePhotoSizeBytes() { return profilePhotoSizeBytes; }
    public void setProfilePhotoSizeBytes(Long profilePhotoSizeBytes) { this.profilePhotoSizeBytes = profilePhotoSizeBytes; }

    public List<String> getIndustryFields() { return industryFields; }
    public void setIndustryFields(List<String> industryFields) { this.industryFields = industryFields; }

    public boolean isRemoved() { return removed; }
    public void setRemoved(boolean removed) { this.removed = removed; }

    public Instant getRemovedAt() { return removedAt; }
    public void setRemovedAt(Instant removedAt) { this.removedAt = removedAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
