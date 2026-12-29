package com.civicsolve.service;

import com.civicsolve.config.DomainConstants;
import com.civicsolve.dto.Dtos.*;
import com.civicsolve.model.*;
import com.civicsolve.repository.IndustryReviewRepository;
import com.civicsolve.repository.StudentWorkRepository;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DtoMapper {
    private final StudentWorkRepository workRepository;
    private final IndustryReviewRepository reviewRepository;

    public DtoMapper(StudentWorkRepository workRepository, IndustryReviewRepository reviewRepository) {
        this.workRepository = workRepository;
        this.reviewRepository = reviewRepository;
    }

    public UserProfileDto toUserProfile(UserEntity u) {
        return new UserProfileDto(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getPhone(),
                u.getRole(),
                u.getDepartment(),
                u.getCompanyName(),
                u.getIndustryFields() == null ? List.of() : List.copyOf(u.getIndustryFields()),
                u.getCollegeName(),
                u.getCollegeVerificationStatus(),
                u.getProfilePhotoUrl(),
                u.getProfilePhotoPublicId(),
                u.getProfilePhotoOriginalName(),
                u.getProfilePhotoMimeType(),
                u.getProfilePhotoSizeBytes(),
                u.isRemoved(),
                u.getCreatedAt()
        );
    }

    public AdminUserDto toAdminUser(UserEntity u) {
        return new AdminUserDto(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getPhone(),
                u.getRole(),
                u.getDepartment(),
                u.getCompanyName(),
                u.getIndustryFields() == null ? List.of() : List.copyOf(u.getIndustryFields()),
                u.getCollegeName(),
                u.getCollegeVerificationStatus(),
                u.getCollegeRequestName(),
                u.getCollegeRequestEmail(),
                u.isRemoved(),
                u.getCreatedAt()
        );
    }

    public String displayUserName(UserEntity u, String fallback) {
        if (u == null) return fallback;
        return u.isRemoved() ? "Removed user" : u.getName();
    }

    public String displayIndustryName(UserEntity u, String fallback) {
        if (u == null) return fallback;
        if (u.isRemoved()) return "Removed user";
        return u.getCompanyName() != null && !u.getCompanyName().isBlank() ? u.getCompanyName() : u.getName();
    }

    public RatingSummaryDto getIndustryRatingSummary(String industryId) {
        List<IndustryReviewEntity> reviews = reviewRepository.findByIndustryIdOrderByUpdatedAtDesc(industryId);
        if (reviews.isEmpty()) {
            return new RatingSummaryDto(0.0, 0);
        }
        double sum = reviews.stream().mapToInt(IndustryReviewEntity::getRating).sum();
        double avg = Math.round((sum / reviews.size()) * 10.0) / 10.0;
        return new RatingSummaryDto(avg, reviews.size());
    }

    public ProblemSummaryDto toProblemSummary(ProblemEntity p, UserEntity citizen, boolean includeCitizenEmail) {
        long working = workRepository.countByProblemIdAndStatus(p.getId(), DomainConstants.WORK_IN_PROGRESS);
        long completed = workRepository.countByProblemIdAndStatus(p.getId(), DomainConstants.WORK_COMPLETED);
        return new ProblemSummaryDto(
                p.getId(),
                p.getTitle(),
                p.getCategory(),
                p.getDescription(),
                p.getPhotoUrl(),
                new LocationDto(p.getLocationLat(), p.getLocationLng()),
                p.getAreaName(),
                p.getPeopleAffected(),
                p.getStatus(),
                p.getRejectReason(),
                p.getCitizenId(),
                displayUserName(citizen, "Community Member"),
                includeCitizenEmail && citizen != null && !citizen.isRemoved() ? citizen.getEmail() : null,
                p.getCreatedAt(),
                p.getVerifiedAt(),
                working,
                completed
        );
    }

    public IndustrySuggestionDto toSuggestionDto(SuggestionEntity s, ProblemEntity p, UserEntity industry) {
        return new IndustrySuggestionDto(
                s.getId(),
                s.getProblemId(),
                p != null ? p.getTitle() : "Problem",
                p != null ? p.getCategory() : "",
                s.getIndustryId(),
                displayUserName(industry, "Industry Partner"),
                displayIndustryName(industry, "Industry Partner"),
                industry != null && industry.isRemoved(),
                industry != null && industry.getIndustryFields() != null ? List.copyOf(industry.getIndustryFields()) : List.of(),
                getIndustryRatingSummary(s.getIndustryId()),
                s.getText(),
                s.getCreatedAt()
        );
    }

    public StudentWorkDto toStudentWorkDto(
            StudentWorkEntity w,
            ProblemEntity p,
            UserEntity student,
            String projectTitle,
            List<String> chatIds
    ) {
        return new StudentWorkDto(
                w.getId(),
                w.getProblemId(),
                p != null ? p.getTitle() : "Problem",
                p != null ? p.getCategory() : "",
                w.getStudentId(),
                displayUserName(student, "Student"),
                student != null && !student.isRemoved() ? student.getDepartment() : null,
                student != null && student.isRemoved(),
                w.getStatus(),
                w.getStartedAt(),
                w.getCompletedAt(),
                projectTitle,
                chatIds
        );
    }

    public ProjectDto toProjectDto(ProjectEntity proj, ProblemEntity p, UserEntity student) {
        return new ProjectDto(
                proj.getId(),
                proj.getProblemId(),
                p != null ? p.getTitle() : "Problem",
                p != null ? p.getCategory() : "Civic Solution",
                proj.getStudentId(),
                displayUserName(student, "Student"),
                student != null && !student.isRemoved() ? student.getDepartment() : null,
                student != null && student.isRemoved(),
                proj.getTitle(),
                proj.getDescription(),
                proj.getFileUrl(),
                proj.getFileOriginalName(),
                proj.getFileMimeType(),
                proj.getFileSizeBytes(),
                proj.getExternalLink(),
                proj.getCreatedAt()
        );
    }

    public IndustryReportDto toReportDto(IndustryReportEntity r, UserEntity student, UserEntity industry) {
        return new IndustryReportDto(
                r.getId(),
                r.getStudentId(),
                displayUserName(student, "Student"),
                student != null && student.isRemoved(),
                r.getIndustryId(),
                displayIndustryName(industry, "Industry"),
                industry != null && industry.isRemoved(),
                r.getCollaborationId(),
                r.getProblemId(),
                r.getReason(),
                r.getDetails(),
                r.getStatus(),
                r.getAdminNote(),
                r.getCreatedAt(),
                r.getResolvedAt()
        );
    }

    public IndustryReviewDto toReviewDto(IndustryReviewEntity r, UserEntity student, UserEntity industry) {
        return new IndustryReviewDto(
                r.getId(),
                r.getIndustryId(),
                displayIndustryName(industry, "Industry"),
                industry != null && industry.isRemoved(),
                r.getStudentId(),
                displayUserName(student, "Student"),
                student != null && student.isRemoved(),
                r.getRating(),
                r.getReviewText(),
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }
}
