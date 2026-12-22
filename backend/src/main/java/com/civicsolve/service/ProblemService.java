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
import java.util.stream.Collectors;

@Service
public class ProblemService {
    private final ProblemRepository problemRepository;
    private final UserRepository userRepository;
    private final StudentWorkRepository workRepository;
    private final ProjectRepository projectRepository;
    private final SuggestionRepository suggestionRepository;
    private final CollaborationRepository collaborationRepository;
    private final ChatRepository chatRepository;
    private final DtoMapper mapper;

    public ProblemService(
            ProblemRepository problemRepository,
            UserRepository userRepository,
            StudentWorkRepository workRepository,
            ProjectRepository projectRepository,
            SuggestionRepository suggestionRepository,
            CollaborationRepository collaborationRepository,
            ChatRepository chatRepository,
            DtoMapper mapper
    ) {
        this.problemRepository = problemRepository;
        this.userRepository = userRepository;
        this.workRepository = workRepository;
        this.projectRepository = projectRepository;
        this.suggestionRepository = suggestionRepository;
        this.collaborationRepository = collaborationRepository;
        this.chatRepository = chatRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ProblemSummaryDto> listApproved(String category, String search) {
        String cat = TextValidation.trim(category);
        String q = TextValidation.trim(search).toLowerCase();

        Map<String, UserEntity> users = loadUsersMap();
        return problemRepository.findByStatusOrderByCreatedAtDesc(DomainConstants.STATUS_APPROVED).stream()
                .filter(p -> cat.isEmpty() || "All".equalsIgnoreCase(cat) || p.getCategory().equals(cat))
                .filter(p -> q.isEmpty()
                        || p.getTitle().toLowerCase().contains(q)
                        || p.getAreaName().toLowerCase().contains(q)
                        || p.getDescription().toLowerCase().contains(q))
                .map(p -> mapper.toProblemSummary(p, users.get(p.getCitizenId()), false))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProblemSummaryDto> listMine(UserEntity citizen) {
        return problemRepository.findByCitizenIdOrderByCreatedAtDesc(citizen.getId()).stream()
                .map(p -> mapper.toProblemSummary(p, citizen, false))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProblemDetailDto getDetail(String problemId, UserEntity currentUser) {
        ProblemEntity problem = problemRepository.findById(problemId)
                .orElseThrow(() -> ApiException.notFound("Problem not found"));

        boolean canViewNonApproved = currentUser != null && (
                DomainConstants.ROLE_ADMIN.equals(currentUser.getRole())
                        || currentUser.getId().equals(problem.getCitizenId())
        );
        if (!DomainConstants.STATUS_APPROVED.equals(problem.getStatus()) && !canViewNonApproved) {
            throw ApiException.forbidden("This problem is not public");
        }

        Map<String, UserEntity> users = loadUsersMap();
        boolean isAdmin = currentUser != null && DomainConstants.ROLE_ADMIN.equals(currentUser.getRole());
        ProblemSummaryDto summary = mapper.toProblemSummary(problem, users.get(problem.getCitizenId()), isAdmin);

        List<IndustrySuggestionDto> suggestions = List.of();
        if (currentUser != null) {
            suggestions = suggestionRepository.findByProblemIdOrderByCreatedAtDesc(problemId).stream()
                    .map(s -> mapper.toSuggestionDto(s, problem, users.get(s.getIndustryId())))
                    .toList();
        }

        StudentWorkDto myWorkDto = null;
        List<RelevantIndustryDto> relevantIndustries = List.of();

        if (currentUser != null && DomainConstants.ROLE_STUDENT.equals(currentUser.getRole())) {
            StudentWorkEntity myWork = workRepository.findByProblemIdAndStudentId(problemId, currentUser.getId())
                    .orElse(null);
            if (myWork != null) {
                String projTitle = projectRepository.findByStudentIdOrderByCreatedAtDesc(currentUser.getId()).stream()
                        .filter(pr -> pr.getProblemId().equals(problemId))
                        .map(ProjectEntity::getTitle)
                        .findFirst()
                        .orElse(null);
                List<String> chatIds = chatRepository.findByStudentIdOrderByCreatedAtDesc(currentUser.getId()).stream()
                        .filter(c -> c.getProblemId().equals(problemId))
                        .map(ChatEntity::getId)
                        .toList();
                myWorkDto = mapper.toStudentWorkDto(myWork, problem, currentUser, projTitle, chatIds);
            }

            if (DomainConstants.STATUS_APPROVED.equals(problem.getStatus())) {
                Map<String, CollaborationEntity> collabByInd = collaborationRepository
                        .findByProblemIdAndStudentId(problemId, currentUser.getId()).stream()
                        .collect(Collectors.toMap(CollaborationEntity::getIndustryId, c -> c, (a, b) -> b));

                Map<String, String> sugByInd = suggestionRepository
                        .findByProblemIdOrderByCreatedAtDesc(problemId).stream()
                        .collect(Collectors.toMap(SuggestionEntity::getIndustryId, SuggestionEntity::getText, (a, b) -> a));

                Map<String, String> chatByInd = chatRepository
                        .findByStudentIdOrderByCreatedAtDesc(currentUser.getId()).stream()
                        .filter(c -> c.getProblemId().equals(problemId))
                        .collect(Collectors.toMap(ChatEntity::getIndustryId, ChatEntity::getId, (a, b) -> a));

                relevantIndustries = userRepository.findByRoleAndRemovedFalse(DomainConstants.ROLE_INDUSTRY).stream()
                        .filter(ind -> ind.getIndustryFields() != null && ind.getIndustryFields().contains(problem.getCategory()))
                        .map(ind -> {
                            CollaborationEntity collab = collabByInd.get(ind.getId());
                            return new RelevantIndustryDto(
                                    ind.getId(),
                                    ind.getName(),
                                    ind.getCompanyName(),
                                    List.copyOf(ind.getIndustryFields()),
                                    ind.isRemoved(),
                                    mapper.getIndustryRatingSummary(ind.getId()),
                                    sugByInd.get(ind.getId()),
                                    collab != null ? collab.getChoice() : null,
                                    chatByInd.get(ind.getId())
                            );
                        })
                        .toList();
            }
        }

        return new ProblemDetailDto(summary, myWorkDto, suggestions, relevantIndustries);
    }

    @Transactional
    public ProblemSummaryDto createProblem(UserEntity citizen, CreateProblemRequest req) {
        String title = TextValidation.trim(req.title());
        if (title.length() < 10 || title.length() > 100) {
            throw ApiException.badRequest("Title must be between 10 and 100 characters");
        }

        String category = TextValidation.trim(req.category());
        if (!DomainConstants.PROBLEM_CATEGORIES.contains(category)) {
            throw ApiException.badRequest("Please select a valid problem category");
        }

        String description = TextValidation.trim(req.description());
        int wc = TextValidation.countWords(description);
        if (wc < 50 || wc > 500) {
            throw ApiException.badRequest("Description must be between 50 and 500 words (currently " + wc + ")");
        }
        int uc = TextValidation.countUniqueWords(description);
        if (uc < 20) {
            throw ApiException.badRequest("Use at least 20 different words to explain clearly (currently " + uc + ")");
        }

        String photoUrl = TextValidation.trim(req.photoUrl());
        if (photoUrl.isEmpty() || !(photoUrl.startsWith("https://") || photoUrl.startsWith("data:image/"))) {
            throw ApiException.badRequest("A valid photo URL (HTTPS) or image preview is required");
        }

        double lat = req.location().lat();
        double lng = req.location().lng();
        if (lat < DomainConstants.INDIA_MIN_LAT || lat > DomainConstants.INDIA_MAX_LAT
                || lng < DomainConstants.INDIA_MIN_LNG || lng > DomainConstants.INDIA_MAX_LNG) {
            throw ApiException.badRequest("Location must be inside India");
        }

        String areaName = TextValidation.trim(req.areaName());
        if (areaName.length() < 3 || areaName.length() > 150) {
            throw ApiException.badRequest("Area name must be between 3 and 150 characters");
        }

        ProblemEntity p = new ProblemEntity();
        p.setId(TextValidation.generateId("prob"));
        p.setTitle(title);
        p.setCategory(category);
        p.setDescription(description);
        p.setPhotoUrl(photoUrl);
        p.setPhotoPublicId(blankToNull(req.photoPublicId()));
        p.setPhotoOriginalName(blankToNull(req.photoOriginalName()));
        p.setPhotoMimeType(blankToNull(req.photoMimeType()));
        p.setPhotoSizeBytes(req.photoSizeBytes());
        p.setLocationLat(lat);
        p.setLocationLng(lng);
        p.setAreaName(areaName);
        p.setPeopleAffected(req.peopleAffected());
        p.setStatus(DomainConstants.STATUS_PENDING);
        p.setCitizenId(citizen.getId());
        p.setCreatedAt(Instant.now());

        problemRepository.save(p);
        return mapper.toProblemSummary(p, citizen, false);
    }

    @Transactional
    public StudentWorkDto expressInterest(UserEntity student, String problemId) {
        ProblemEntity problem = problemRepository.findById(problemId)
                .orElseThrow(() -> ApiException.notFound("Problem not found"));
        if (!DomainConstants.STATUS_APPROVED.equals(problem.getStatus())) {
            throw ApiException.badRequest("Only approved problems can be worked on");
        }

        StudentWorkEntity existing = workRepository.findByProblemIdAndStudentId(problemId, student.getId())
                .orElse(null);
        if (existing != null) {
            return mapper.toStudentWorkDto(existing, problem, student, null, List.of());
        }

        StudentWorkEntity work = new StudentWorkEntity();
        work.setId(TextValidation.generateId("wrk"));
        work.setProblemId(problemId);
        work.setStudentId(student.getId());
        work.setStatus(DomainConstants.WORK_IN_PROGRESS);
        work.setStartedAt(Instant.now());
        workRepository.save(work);

        return mapper.toStudentWorkDto(work, problem, student, null, List.of());
    }

    @Transactional(readOnly = true)
    public List<StudentWorkDto> getMyWorks(UserEntity student) {
        List<StudentWorkEntity> works = workRepository.findByStudentIdOrderByStartedAtDesc(student.getId());
        Map<String, ProblemEntity> problems = loadProblemsMap();
        Map<String, String> projByProb = projectRepository.findByStudentIdOrderByCreatedAtDesc(student.getId()).stream()
                .collect(Collectors.toMap(ProjectEntity::getProblemId, ProjectEntity::getTitle, (a, b) -> a));
        Map<String, List<String>> chatsByProb = chatRepository.findByStudentIdOrderByCreatedAtDesc(student.getId()).stream()
                .collect(Collectors.groupingBy(ChatEntity::getProblemId,
                        Collectors.mapping(ChatEntity::getId, Collectors.toList())));

        return works.stream()
                .map(w -> mapper.toStudentWorkDto(
                        w,
                        problems.get(w.getProblemId()),
                        student,
                        projByProb.get(w.getProblemId()),
                        chatsByProb.getOrDefault(w.getProblemId(), List.of())
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProjectDto> getMyProjects(UserEntity student) {
        Map<String, ProblemEntity> problems = loadProblemsMap();
        return projectRepository.findByStudentIdOrderByCreatedAtDesc(student.getId()).stream()
                .map(pr -> mapper.toProjectDto(pr, problems.get(pr.getProblemId()), student))
                .toList();
    }

    @Transactional
    public ProjectDto uploadProject(UserEntity student, CreateProjectRequest req) {
        ProblemEntity problem = problemRepository.findById(req.problemId())
                .orElseThrow(() -> ApiException.notFound("Problem not found"));

        StudentWorkEntity work = workRepository.findByProblemIdAndStudentId(req.problemId(), student.getId())
                .orElseThrow(() -> ApiException.badRequest("You must click Interested on this problem before uploading a project"));

        if (DomainConstants.WORK_COMPLETED.equals(work.getStatus())
                || projectRepository.existsByProblemIdAndStudentId(req.problemId(), student.getId())) {
            throw ApiException.conflict("You have already uploaded a project for this problem");
        }

        String title = TextValidation.trim(req.title());
        if (title.length() < 5 || title.length() > 100) {
            throw ApiException.badRequest("Title must be between 5 and 100 characters");
        }

        String description = TextValidation.trim(req.description());
        int wc = TextValidation.countWords(description);
        if (wc < 50 || wc > 1000) {
            throw ApiException.badRequest("Description must be between 50 and 1000 words (currently " + wc + ")");
        }

        String fileUrl = blankToNull(req.fileUrl());
        String link = blankToNull(req.link());
        if (fileUrl == null && link == null) {
            throw ApiException.badRequest("Provide at least one: upload a project file or enter an HTTPS project link");
        }
        if (link != null && !TextValidation.isValidHttpsUrl(link)) {
            throw ApiException.badRequest("Link must be a valid https:// URL");
        }

        Instant now = Instant.now();
        ProjectEntity project = new ProjectEntity();
        project.setId(TextValidation.generateId("proj"));
        project.setProblemId(problem.getId());
        project.setStudentId(student.getId());
        project.setTitle(title);
        project.setDescription(description);
        project.setFileUrl(fileUrl);
        project.setFilePublicId(blankToNull(req.filePublicId()));
        project.setFileOriginalName(blankToNull(req.fileOriginalName()));
        project.setFileMimeType(blankToNull(req.fileMimeType()));
        project.setFileSizeBytes(req.fileSizeBytes());
        project.setExternalLink(link);
        project.setCreatedAt(now);
        projectRepository.save(project);

        work.setStatus(DomainConstants.WORK_COMPLETED);
        work.setCompletedAt(now);
        workRepository.save(work);

        return mapper.toProjectDto(project, problem, student);
    }

    @Transactional
    public IndustrySuggestionDto createSuggestion(UserEntity industry, CreateSuggestionRequest req) {
        ProblemEntity problem = problemRepository.findById(req.problemId())
                .orElseThrow(() -> ApiException.notFound("Problem not found"));
        if (!DomainConstants.STATUS_APPROVED.equals(problem.getStatus())) {
            throw ApiException.badRequest("Suggestions can only be posted on approved problems");
        }

        String text = TextValidation.trim(req.text());
        int wc = TextValidation.countWords(text);
        if (wc < 30 || wc > 300) {
            throw ApiException.badRequest("Suggestion must be between 30 and 300 words (currently " + wc + ")");
        }

        if (suggestionRepository.existsDuplicateText(problem.getId(), text)) {
            throw ApiException.conflict("This exact suggestion text has already been posted on this problem");
        }

        SuggestionEntity sug = new SuggestionEntity();
        sug.setId(TextValidation.generateId("sug"));
        sug.setProblemId(problem.getId());
        sug.setIndustryId(industry.getId());
        sug.setText(text);
        sug.setCreatedAt(Instant.now());
        suggestionRepository.save(sug);

        return mapper.toSuggestionDto(sug, problem, industry);
    }

    @Transactional(readOnly = true)
    public List<IndustrySuggestionDto> getMySuggestions(UserEntity industry) {
        Map<String, ProblemEntity> problems = loadProblemsMap();
        return suggestionRepository.findByIndustryIdOrderByCreatedAtDesc(industry.getId()).stream()
                .map(s -> mapper.toSuggestionDto(s, problems.get(s.getProblemId()), industry))
                .toList();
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

    private String blankToNull(String val) {
        String trimmed = TextValidation.trim(val);
        return trimmed.isEmpty() ? null : trimmed;
    }
}
