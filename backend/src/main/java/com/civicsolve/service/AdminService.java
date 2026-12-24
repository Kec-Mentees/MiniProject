package com.civicsolve.service;

import com.civicsolve.config.DomainConstants;
import com.civicsolve.dto.Dtos.*;
import com.civicsolve.exception.ApiException;
import com.civicsolve.model.*;
import com.civicsolve.repository.*;
import com.civicsolve.util.TextValidation;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
public class AdminService {
    private final UserRepository userRepository;
    private final ProblemRepository problemRepository;
    private final StudentWorkRepository workRepository;
    private final ProjectRepository projectRepository;
    private final SuggestionRepository suggestionRepository;
    private final CollaborationRepository collaborationRepository;
    private final ChatRepository chatRepository;
    private final IndustryReportRepository reportRepository;
    private final IndustryReviewRepository reviewRepository;
    private final CollaborationChatService chatService;
    private final DtoMapper mapper;

    public AdminService(
            UserRepository userRepository,
            ProblemRepository problemRepository,
            StudentWorkRepository workRepository,
            ProjectRepository projectRepository,
            SuggestionRepository suggestionRepository,
            CollaborationRepository collaborationRepository,
            ChatRepository chatRepository,
            IndustryReportRepository reportRepository,
            IndustryReviewRepository reviewRepository,
            CollaborationChatService chatService,
            DtoMapper mapper
    ) {
        this.userRepository = userRepository;
        this.problemRepository = problemRepository;
        this.workRepository = workRepository;
        this.projectRepository = projectRepository;
        this.suggestionRepository = suggestionRepository;
        this.collaborationRepository = collaborationRepository;
        this.chatRepository = chatRepository;
        this.reportRepository = reportRepository;
        this.reviewRepository = reviewRepository;
        this.chatService = chatService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public AdminDashboardDto getDashboard() {
        AdminStatsDto stats = new AdminStatsDto(
                problemRepository.countByStatus(DomainConstants.STATUS_PENDING),
                problemRepository.countByStatus(DomainConstants.STATUS_APPROVED),
                problemRepository.countByStatus(DomainConstants.STATUS_REJECTED),
                userRepository.countByRoleAndRemovedFalse(DomainConstants.ROLE_CITIZEN),
                userRepository.countByRoleAndRemovedFalse(DomainConstants.ROLE_STUDENT),
                userRepository.countByRoleAndRemovedFalse(DomainConstants.ROLE_INDUSTRY),
                workRepository.countByStatus(DomainConstants.WORK_IN_PROGRESS),
                workRepository.countByStatus(DomainConstants.WORK_COMPLETED),
                projectRepository.count(),
                suggestionRepository.count()
        );

        Map<String, UserEntity> users = loadUsersMap();
        List<ProblemSummaryDto> pending = problemRepository
                .findByStatusOrderByCreatedAtDesc(DomainConstants.STATUS_PENDING).stream()
                .map(p -> mapper.toProblemSummary(p, users.get(p.getCitizenId()), true))
                .toList();

        return new AdminDashboardDto(stats, pending);
    }

    @Transactional(readOnly = true)
    public List<ProblemSummaryDto> listProblems(String status, String category, String search) {
        String st = TextValidation.trim(status);
        String cat = TextValidation.trim(category);
        String q = TextValidation.trim(search).toLowerCase();
        Map<String, UserEntity> users = loadUsersMap();

        return problemRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(p -> st.isEmpty() || "All".equalsIgnoreCase(st) || p.getStatus().equalsIgnoreCase(st))
                .filter(p -> cat.isEmpty() || "All".equalsIgnoreCase(cat) || p.getCategory().equals(cat))
                .filter(p -> {
                    if (q.isEmpty()) return true;
                    UserEntity citizen = users.get(p.getCitizenId());
                    String cName = citizen != null ? citizen.getName().toLowerCase() : "";
                    return p.getTitle().toLowerCase().contains(q)
                            || p.getAreaName().toLowerCase().contains(q)
                            || cName.contains(q);
                })
                .map(p -> mapper.toProblemSummary(p, users.get(p.getCitizenId()), true))
                .toList();
    }

    @Transactional
    public ProblemSummaryDto verifyProblem(UserEntity admin, String problemId, VerifyProblemRequest req) {
        ProblemEntity problem = problemRepository.findById(problemId)
                .orElseThrow(() -> ApiException.notFound("Problem not found"));

        if (!DomainConstants.STATUS_PENDING.equals(problem.getStatus())) {
            throw ApiException.conflict("This problem has already been verified and cannot be changed");
        }

        String decision = TextValidation.trim(req.decision());
        if (!DomainConstants.STATUS_APPROVED.equals(decision) && !DomainConstants.STATUS_REJECTED.equals(decision)) {
            throw ApiException.badRequest("Decision must be Approved or Rejected");
        }

        if (DomainConstants.STATUS_REJECTED.equals(decision)) {
            String reason = TextValidation.trim(req.rejectReason());
            if (!DomainConstants.REJECT_REASONS.contains(reason)) {
                throw ApiException.badRequest("Please select a valid rejection reason");
            }
            problem.setRejectReason(reason);
        } else {
            problem.setRejectReason(null);
        }

        problem.setStatus(decision);
        problem.setVerifiedAt(Instant.now());
        problem.setVerifiedBy(admin.getId());
        problemRepository.save(problem);

        UserEntity citizen = userRepository.findById(problem.getCitizenId()).orElse(null);
        return mapper.toProblemSummary(problem, citizen, true);
    }

    @Transactional(readOnly = true)
    public List<AdminUserDto> listUsers(String role, String search) {
        String r = TextValidation.trim(role).toLowerCase();
        String q = TextValidation.trim(search).toLowerCase();

        return userRepository.findByRemovedFalseAndRoleNot(DomainConstants.ROLE_ADMIN).stream()
                .filter(u -> r.isEmpty() || "all".equals(r) || u.getRole().equalsIgnoreCase(r))
                .filter(u -> q.isEmpty()
                        || u.getName().toLowerCase().contains(q)
                        || u.getEmail().toLowerCase().contains(q)
                        || (u.getCompanyName() != null && u.getCompanyName().toLowerCase().contains(q))
                        || (u.getDepartment() != null && u.getDepartment().toLowerCase().contains(q)))
                .map(mapper::toAdminUser)
                .toList();
    }

    @Transactional
    public void reviewStudentCollege(String userId, CollegeReviewRequest req) {
        UserEntity student = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        if (!DomainConstants.ROLE_STUDENT.equals(student.getRole())
                || !DomainConstants.COLLEGE_STATUS_PENDING.equals(student.getCollegeVerificationStatus())) {
            throw ApiException.conflict("This student has no pending college request");
        }

        String decision = TextValidation.trim(req.decision()).toLowerCase();
        if (!"approve".equals(decision) && !"reject".equals(decision)) {
            throw ApiException.badRequest("Choose approve or reject");
        }

        if ("approve".equals(decision)) {
            student.setCollegeName(student.getCollegeRequestName());
            student.setCollegeVerificationStatus(DomainConstants.COLLEGE_STATUS_VERIFIED);
        } else {
            student.setCollegeVerificationStatus(DomainConstants.COLLEGE_STATUS_REJECTED);
        }
        student.setCollegeRequestName(null);
        student.setCollegeRequestEmail(null);
        userRepository.save(student);
    }

    @Transactional
    public void removeUser(UserEntity admin, String userId) {
        UserEntity target = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        if (DomainConstants.ROLE_ADMIN.equals(target.getRole()) || target.getId().equals(admin.getId())) {
            throw ApiException.badRequest("Admin accounts cannot be removed");
        }
        target.setRemoved(true);
        target.setRemovedAt(Instant.now());
        userRepository.save(target);
    }

    @Transactional(readOnly = true)
    public List<StudentWorkDto> listWorks(String status, String category, String search) {
        String st = TextValidation.trim(status);
        String cat = TextValidation.trim(category);
        String q = TextValidation.trim(search).toLowerCase();
        Map<String, UserEntity> users = loadUsersMap();
        Map<String, ProblemEntity> problems = loadProblemsMap();

        return workRepository.findAll().stream()
                .sorted(Comparator.comparing(StudentWorkEntity::getStartedAt).reversed())
                .filter(w -> st.isEmpty() || "All".equalsIgnoreCase(st) || w.getStatus().equalsIgnoreCase(st))
                .filter(w -> {
                    ProblemEntity p = problems.get(w.getProblemId());
                    return cat.isEmpty() || "All".equalsIgnoreCase(cat) || (p != null && p.getCategory().equals(cat));
                })
                .filter(w -> {
                    if (q.isEmpty()) return true;
                    ProblemEntity p = problems.get(w.getProblemId());
                    UserEntity s = users.get(w.getStudentId());
                    return (p != null && p.getTitle().toLowerCase().contains(q))
                            || (s != null && s.getName().toLowerCase().contains(q));
                })
                .map(w -> mapper.toStudentWorkDto(w, problems.get(w.getProblemId()), users.get(w.getStudentId()), null, List.of()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<IndustrySuggestionDto> listSuggestions(String category, String search) {
        String cat = TextValidation.trim(category);
        String q = TextValidation.trim(search).toLowerCase();
        Map<String, UserEntity> users = loadUsersMap();
        Map<String, ProblemEntity> problems = loadProblemsMap();

        return suggestionRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(s -> {
                    ProblemEntity p = problems.get(s.getProblemId());
                    return cat.isEmpty() || "All".equalsIgnoreCase(cat) || (p != null && p.getCategory().equals(cat));
                })
                .filter(s -> {
                    if (q.isEmpty()) return true;
                    ProblemEntity p = problems.get(s.getProblemId());
                    UserEntity ind = users.get(s.getIndustryId());
                    return s.getText().toLowerCase().contains(q)
                            || (p != null && p.getTitle().toLowerCase().contains(q))
                            || (ind != null && mapper.displayIndustryName(ind, "").toLowerCase().contains(q));
                })
                .map(s -> mapper.toSuggestionDto(s, problems.get(s.getProblemId()), users.get(s.getIndustryId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CollaborationDto> listCollaborations(String choice, String category, String search) {
        String ch = TextValidation.trim(choice);
        String cat = TextValidation.trim(category);
        String q = TextValidation.trim(search).toLowerCase();
        Map<String, UserEntity> users = loadUsersMap();
        Map<String, ProblemEntity> problems = loadProblemsMap();

        return collaborationRepository.findAllByOrderByUpdatedAtDesc().stream()
                .filter(c -> ch.isEmpty() || "All".equalsIgnoreCase(ch) || c.getChoice().equalsIgnoreCase(ch))
                .filter(c -> {
                    ProblemEntity p = problems.get(c.getProblemId());
                    return cat.isEmpty() || "All".equalsIgnoreCase(cat) || (p != null && p.getCategory().equals(cat));
                })
                .filter(c -> {
                    if (q.isEmpty()) return true;
                    ProblemEntity p = problems.get(c.getProblemId());
                    UserEntity stu = users.get(c.getStudentId());
                    UserEntity ind = users.get(c.getIndustryId());
                    return (p != null && p.getTitle().toLowerCase().contains(q))
                            || (stu != null && stu.getName().toLowerCase().contains(q))
                            || (ind != null && mapper.displayIndustryName(ind, "").toLowerCase().contains(q));
                })
                .map(c -> {
                    ProblemEntity p = problems.get(c.getProblemId());
                    UserEntity stu = users.get(c.getStudentId());
                    UserEntity ind = users.get(c.getIndustryId());
                    String chatId = chatRepository
                            .findByProblemIdAndStudentIdAndIndustryId(c.getProblemId(), c.getStudentId(), c.getIndustryId())
                            .map(ChatEntity::getId).orElse(null);
                    return new CollaborationDto(
                            c.getId(),
                            c.getProblemId(),
                            p != null ? p.getTitle() : "Problem",
                            p != null ? p.getCategory() : "",
                            c.getStudentId(),
                            mapper.displayUserName(stu, "Student"),
                            stu != null && stu.isRemoved(),
                            c.getIndustryId(),
                            mapper.displayIndustryName(ind, "Industry"),
                            ind != null && ind.isRemoved(),
                            c.getChoice(),
                            c.getUpdatedAt(),
                            chatId
                    );
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ChatDto> listChats(String category, String search) {
        String cat = TextValidation.trim(category);
        String q = TextValidation.trim(search).toLowerCase();
        Map<String, UserEntity> users = loadUsersMap();
        Map<String, ProblemEntity> problems = loadProblemsMap();

        return chatRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> {
                    ProblemEntity p = problems.get(c.getProblemId());
                    return cat.isEmpty() || "All".equalsIgnoreCase(cat) || (p != null && p.getCategory().equals(cat));
                })
                .filter(c -> {
                    if (q.isEmpty()) return true;
                    ProblemEntity p = problems.get(c.getProblemId());
                    UserEntity stu = users.get(c.getStudentId());
                    UserEntity ind = users.get(c.getIndustryId());
                    return (p != null && p.getTitle().toLowerCase().contains(q))
                            || (stu != null && stu.getName().toLowerCase().contains(q))
                            || (ind != null && mapper.displayIndustryName(ind, "").toLowerCase().contains(q));
                })
                .map(c -> chatService.toChatDto(c, problems.get(c.getProblemId()), users.get(c.getStudentId()), users.get(c.getIndustryId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProjectDto> listProjects() {
        Map<String, UserEntity> users = loadUsersMap();
        Map<String, ProblemEntity> problems = loadProblemsMap();
        return projectRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(pr -> mapper.toProjectDto(pr, problems.get(pr.getProblemId()), users.get(pr.getStudentId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<IndustryReportDto> listReports(String status, String search) {
        String st = TextValidation.trim(status);
        String q = TextValidation.trim(search).toLowerCase();
        Map<String, UserEntity> users = loadUsersMap();

        return reportRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(r -> st.isEmpty() || "All".equalsIgnoreCase(st) || r.getStatus().equalsIgnoreCase(st))
                .filter(r -> {
                    if (q.isEmpty()) return true;
                    UserEntity stu = users.get(r.getStudentId());
                    UserEntity ind = users.get(r.getIndustryId());
                    return r.getReason().toLowerCase().contains(q)
                            || r.getDetails().toLowerCase().contains(q)
                            || mapper.displayUserName(stu, "").toLowerCase().contains(q)
                            || mapper.displayIndustryName(ind, "").toLowerCase().contains(q);
                })
                .map(r -> mapper.toReportDto(r, users.get(r.getStudentId()), users.get(r.getIndustryId())))
                .toList();
    }

    @Transactional
    public IndustryReportDto updateReport(UserEntity admin, String reportId, UpdateReportRequest req) {
        IndustryReportEntity report = reportRepository.findById(reportId)
                .orElseThrow(() -> ApiException.notFound("Report not found"));

        String status = TextValidation.trim(req.status()).toLowerCase();
        if (!DomainConstants.REPORT_RESOLVED.equals(status) && !DomainConstants.REPORT_DISMISSED.equals(status)) {
            throw ApiException.badRequest("Status must be resolved or dismissed");
        }

        String note = TextValidation.trim(req.adminNote());
        report.setStatus(status);
        report.setAdminNote(note.isEmpty() ? null : note);
        report.setResolvedAt(Instant.now());
        report.setResolvedBy(admin.getId());
        reportRepository.save(report);

        UserEntity stu = userRepository.findById(report.getStudentId()).orElse(null);
        UserEntity ind = userRepository.findById(report.getIndustryId()).orElse(null);
        return mapper.toReportDto(report, stu, ind);
    }

    @Transactional(readOnly = true)
    public List<IndustryReviewDto> listReviews(String search) {
        String q = TextValidation.trim(search).toLowerCase();
        Map<String, UserEntity> users = loadUsersMap();

        return reviewRepository.findAllByOrderByUpdatedAtDesc().stream()
                .filter(rev -> {
                    if (q.isEmpty()) return true;
                    UserEntity stu = users.get(rev.getStudentId());
                    UserEntity ind = users.get(rev.getIndustryId());
                    return (rev.getReviewText() != null && rev.getReviewText().toLowerCase().contains(q))
                            || mapper.displayUserName(stu, "").toLowerCase().contains(q)
                            || mapper.displayIndustryName(ind, "").toLowerCase().contains(q);
                })
                .map(rev -> mapper.toReviewDto(rev, users.get(rev.getStudentId()), users.get(rev.getIndustryId())))
                .toList();
    }

    @Transactional
    public void deleteReview(String reviewId) {
        if (!reviewRepository.existsById(reviewId)) {
            throw ApiException.notFound("Review not found");
        }
        reviewRepository.deleteById(reviewId);
    }

    private Map<String, UserEntity> loadUsersMap() {
        Map<String, UserEntity> map = new HashMap<>();
        for (UserEntity u : userRepository.findAll()) map.put(u.getId(), u);
        return map;
    }

    private Map<String, ProblemEntity> loadProblemsMap() {
        Map<String, ProblemEntity> map = new HashMap<>();
        for (ProblemEntity p : problemRepository.findAll()) map.put(p.getId(), p);
        return map;
    }
}
