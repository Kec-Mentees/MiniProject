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
@Table(name = "signup_otp_challenges")
public class SignupOtpChallengeEntity {
    @Id
    @Column(length = 255)
    private String email;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(nullable = false, length = 10)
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

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "signup_otp_industry_fields",
            joinColumns = @JoinColumn(name = "signup_email", referencedColumnName = "email")
    )
    @Column(name = "category", nullable = false, length = 60)
    private List<String> industryFields = new ArrayList<>();

    @Column(name = "otp_hash", nullable = false, length = 64)
    private String otpHash;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "last_sent_at", nullable = false)
    private Instant lastSentAt;

    @Column(name = "failed_attempts", nullable = false)
    private int failedAttempts;

    @Column(name = "resend_count", nullable = false)
    private int resendCount;

    @Column(name = "locked_until")
    private Instant lockedUntil;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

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

    public List<String> getIndustryFields() { return industryFields; }
    public void setIndustryFields(List<String> industryFields) { this.industryFields = industryFields; }

    public String getOtpHash() { return otpHash; }
    public void setOtpHash(String otpHash) { this.otpHash = otpHash; }

    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }

    public Instant getLastSentAt() { return lastSentAt; }
    public void setLastSentAt(Instant lastSentAt) { this.lastSentAt = lastSentAt; }

    public int getFailedAttempts() { return failedAttempts; }
    public void setFailedAttempts(int failedAttempts) { this.failedAttempts = failedAttempts; }

    public int getResendCount() { return resendCount; }
    public void setResendCount(int resendCount) { this.resendCount = resendCount; }

    public Instant getLockedUntil() { return lockedUntil; }
    public void setLockedUntil(Instant lockedUntil) { this.lockedUntil = lockedUntil; }
}
