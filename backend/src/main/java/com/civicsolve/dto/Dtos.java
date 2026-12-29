package com.civicsolve.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class Dtos {
    private Dtos() {}

    // --- Shared ---
    public record LocationDto(
            @NotNull(message = "Latitude is required") Double lat,
            @NotNull(message = "Longitude is required") Double lng
    ) {}

    public record UploadMetadataDto(
            String url,
            String publicId,
            String originalName,
            String mimeType,
            Long sizeBytes
    ) {}

    public record RatingSummaryDto(double average, long count) {}

    // --- Auth & Users ---
    public record LoginRequest(
            @NotBlank(message = "Email is required") String email,
            @NotBlank(message = "Password is required") String password,
            @NotBlank(message = "Role is required") String role
    ) {}

    public record SignupRequest(
            @NotBlank(message = "Name is required") String name,
            @NotBlank(message = "Email is required") String email,
            @NotBlank(message = "Phone number is required") String phone,
            @NotBlank(message = "Role is required") String role,
            @NotBlank(message = "Password is required") String password,
            String department,
            String companyName,
            List<String> industryFields,
            String college,
            String requestedCollegeName,
            String requestedCollegeEmail
    ) {}

    public record UserProfileDto(
            String id,
            String name,
            String email,
            String phone,
            String role,
            String department,
            String companyName,
            List<String> industryFields,
            String collegeName,
            String collegeVerificationStatus,
            String profilePhotoUrl,
            String profilePhotoPublicId,
            String profilePhotoOriginalName,
            String profilePhotoMimeType,
            Long profilePhotoSizeBytes,
            boolean removed,
            Instant createdAt
    ) {}

    public record ProfileUpdateRequest(
            @NotBlank(message = "Name is required")
            @Size(min = 3, max = 50, message = "Name must be between 3 and 50 characters")
            String name,
            @NotBlank(message = "Phone number is required")
            @Pattern(regexp = "^[6-9]\\d{9}$", message = "Phone must be 10 digits starting with 6, 7, 8, or 9")
            String phone,
            @Size(max = 50, message = "Department cannot exceed 50 characters")
            String department,
            @Size(max = 120, message = "Company name cannot exceed 120 characters")
            String companyName,
            List<String> industryFields,
            @Size(max = 2048, message = "Profile photo URL is too long")
            String profilePhotoUrl,
            @Size(max = 255, message = "Profile photo ID is too long")
            String profilePhotoPublicId,
            @Size(max = 255, message = "Profile photo filename is too long")
            String profilePhotoOriginalName,
            @Size(max = 100, message = "Profile photo type is too long")
            String profilePhotoMimeType,
            Long profilePhotoSizeBytes
    ) {}

    public record AuthResponse(
            String accessToken,
            String tokenType,
            long expiresIn,
            UserProfileDto user
    ) {}

    public record AdminUserDto(
            String id,
            String name,
            String email,
            String phone,
            String role,
            String department,
            String companyName,
            List<String> industryFields,
            String collegeName,
            String collegeVerificationStatus,
            String collegeRequestName,
            String collegeRequestEmail,
            boolean removed,
            Instant createdAt
    ) {}

    public record CollegeReviewRequest(
            @NotBlank(message = "Review decision is required") String decision
    ) {}

    public record CollegeOptionDto(String name, List<String> emailDomains) {}

    public record SignupOtpVerifyRequest(
            @NotBlank(message = "Email is required") String email,
            @NotBlank(message = "Verification code is required")
            @Pattern(regexp = "\\d{8}", message = "Enter the 8-digit verification code")
            String code
    ) {}

    public record SignupOtpResendRequest(
            @NotBlank(message = "Email is required") String email
    ) {}

    public record SignupOtpResponse(long expiresInSeconds, long resendAfterSeconds) {}

    public record PasswordResetRequest(
            @NotBlank(message = "Email is required")
            @Size(max = 254, message = "Email is too long")
            String email
    ) {}

    public record PasswordResetVerifyRequest(
            @NotBlank(message = "Email is required")
            @Size(max = 254, message = "Email is too long")
            String email,
            @NotBlank(message = "Verification code is required")
            @Pattern(regexp = "\\d{8}", message = "Enter the 8-digit verification code")
            String code
    ) {}

    public record PasswordResetCompleteRequest(
            @NotBlank(message = "Email is required")
            @Size(max = 254, message = "Email is too long")
            String email,
            @NotBlank(message = "Reset session is required")
            @Pattern(regexp = "[a-fA-F0-9]{64}", message = "Reset session is invalid or expired")
            String resetToken,
            @NotBlank(message = "New password is required")
            @Size(max = 128, message = "Password cannot exceed 128 characters")
            String newPassword
    ) {}

    public record PasswordResetVerifyResponse(String resetToken, long expiresInSeconds) {}

    // --- Problems ---
    public record CreateProblemRequest(
            @NotBlank(message = "Title is required") String title,
            @NotBlank(message = "Category is required") String category,
            @NotBlank(message = "Description is required") String description,
            @NotBlank(message = "Photo URL is required") String photoUrl,
            String photoPublicId,
            String photoOriginalName,
            String photoMimeType,
            Long photoSizeBytes,
            @NotNull(message = "Location is required") LocationDto location,
            @NotBlank(message = "Affected area name is required") String areaName,
            @NotNull(message = "People affected is required")
            @Min(value = 10, message = "Must be a whole number of at least 10") Integer peopleAffected
    ) {}

    public record VerifyProblemRequest(
            @NotBlank(message = "Decision is required") String decision,
            String rejectReason
    ) {}

    public record ProblemSummaryDto(
            String id,
            String title,
            String category,
            String description,
            String photoUrl,
            LocationDto location,
            String areaName,
            int peopleAffected,
            String status,
            String rejectReason,
            String citizenId,
            String citizenName,
            String citizenEmail, // populated ONLY for admin endpoints
            Instant createdAt,
            Instant verifiedAt,
            long workingCount,
            long completedCount
    ) {}

    public record IndustrySuggestionDto(
            String id,
            String problemId,
            String problemTitle,
            String problemCategory,
            String industryId,
            String industryName,
            String companyName,
            boolean industryRemoved,
            List<String> industryFields,
            RatingSummaryDto industryRating,
            String text,
            Instant createdAt
    ) {}

    public record RelevantIndustryDto(
            String id,
            String name,
            String companyName,
            List<String> industryFields,
            boolean removed,
            RatingSummaryDto rating,
            String suggestionText,
            String collaborationChoice, // null, Accepted, Rejected
            String chatId
    ) {}

    public record StudentWorkDto(
            String id,
            String problemId,
            String problemTitle,
            String problemCategory,
            String studentId,
            String studentName,
            String studentDepartment,
            boolean studentRemoved,
            String status,
            Instant startedAt,
            Instant completedAt,
            String projectTitle,
            List<String> chatIds
    ) {}

    public record ProblemDetailDto(
            ProblemSummaryDto problem,
            StudentWorkDto myWork,
            List<IndustrySuggestionDto> suggestions,
            List<RelevantIndustryDto> relevantIndustries
    ) {}

    // --- Projects ---
    public record CreateProjectRequest(
            @NotBlank(message = "Problem is required") String problemId,
            @NotBlank(message = "Project title is required") String title,
            @NotBlank(message = "Project description is required") String description,
            String fileUrl,
            String filePublicId,
            String fileOriginalName,
            String fileMimeType,
            Long fileSizeBytes,
            String link
    ) {}

    public record ProjectDto(
            String id,
            String problemId,
            String problemTitle,
            String problemCategory,
            String studentId,
            String studentName,
            String studentDepartment,
            boolean studentRemoved,
            String title,
            String description,
            String fileUrl,
            String fileOriginalName,
            String fileMimeType,
            Long fileSizeBytes,
            String link,
            Instant createdAt
    ) {}

    // --- Suggestions ---
    public record CreateSuggestionRequest(
            @NotBlank(message = "Problem is required") String problemId,
            @NotBlank(message = "Suggestion text is required") String text
    ) {}

    // --- Collaborations & Chats ---
    public record CollaborationRequest(
            @NotBlank(message = "Problem is required") String problemId,
            @NotBlank(message = "Industry is required") String industryId,
            @NotBlank(message = "Choice is required") String choice
    ) {}

    public record CollaborationDto(
            String id,
            String problemId,
            String problemTitle,
            String problemCategory,
            String studentId,
            String studentName,
            boolean studentRemoved,
            String industryId,
            String industryName,
            boolean industryRemoved,
            String choice,
            Instant updatedAt,
            String chatId
    ) {}

    public record ChatMessageDto(
            String id,
            String chatId,
            String senderId,
            String text,
            Instant sentAt
    ) {}

    public record SendMessageRequest(
            @NotBlank(message = "Message cannot be empty")
            @Size(max = 500, message = "Message cannot exceed 500 characters")
            String text
    ) {}

    public record ChatDto(
            String id,
            String problemId,
            String problemTitle,
            String problemCategory,
            String studentId,
            String studentName,
            String studentDepartment,
            boolean studentRemoved,
            String industryId,
            String industryName,
            String industryContactName,
            List<String> industryFields,
            boolean industryRemoved,
            RatingSummaryDto industryRating,
            String collaborationId,
            List<ChatMessageDto> messages
    ) {}

    // --- Reports ---
    public record CreateReportRequest(
            @NotBlank(message = "Industry is required") String industryId,
            @NotBlank(message = "Problem is required") String problemId,
            String collaborationId,
            @NotBlank(message = "Reason is required") String reason,
            @NotBlank(message = "Details are required")
            @Size(min = 20, max = 500, message = "Details must be between 20 and 500 characters")
            String details
    ) {}

    public record UpdateReportRequest(
            @NotBlank(message = "Status is required") String status,
            @Size(max = 500, message = "Admin note cannot exceed 500 characters") String adminNote
    ) {}

    public record IndustryReportDto(
            String id,
            String studentId,
            String studentName,
            boolean studentRemoved,
            String industryId,
            String industryName,
            boolean industryRemoved,
            String collaborationId,
            String problemId,
            String reason,
            String details,
            String status,
            String adminNote,
            Instant createdAt,
            Instant resolvedAt
    ) {}

    // --- Reviews ---
    public record UpsertReviewRequest(
            @Min(value = 1, message = "Rating must be between 1 and 5")
            @Max(value = 5, message = "Rating must be between 1 and 5")
            int rating,
            @Size(max = 300, message = "Review cannot exceed 300 characters")
            String reviewText
    ) {}

    public record IndustryReviewDto(
            String id,
            String industryId,
            String industryName,
            boolean industryRemoved,
            String studentId,
            String studentName,
            boolean studentRemoved,
            int rating,
            String reviewText,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record IndustryReviewsResponse(
            RatingSummaryDto summary,
            List<IndustryReviewDto> reviews
    ) {}

    // --- Admin Dashboard ---
    public record AdminStatsDto(
            long pendingProblems,
            long approvedProblems,
            long rejectedProblems,
            long citizens,
            long students,
            long industries,
            long studentsWorking,
            long completedWorks,
            long projects,
            long suggestions
    ) {}

    public record AdminDashboardDto(
            AdminStatsDto stats,
            List<ProblemSummaryDto> pendingProblems
    ) {}

    // --- Upload ---
    public record UploadConfigDto(boolean backendUploadEnabled) {}

    public record UploadResponseDto(
            String url,
            String publicId,
            String originalName,
            String mimeType,
            long sizeBytes,
            String mode
    ) {}
}
