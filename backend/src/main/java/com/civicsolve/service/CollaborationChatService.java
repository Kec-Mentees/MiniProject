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
public class CollaborationChatService {
    private final CollaborationRepository collaborationRepository;
    private final ChatRepository chatRepository;
    private final ChatMessageRepository messageRepository;
    private final StudentWorkRepository workRepository;
    private final ProblemRepository problemRepository;
    private final UserRepository userRepository;
    private final IndustryReportRepository reportRepository;
    private final IndustryReviewRepository reviewRepository;
    private final DtoMapper mapper;

    public CollaborationChatService(
            CollaborationRepository collaborationRepository,
            ChatRepository chatRepository,
            ChatMessageRepository messageRepository,
            StudentWorkRepository workRepository,
            ProblemRepository problemRepository,
            UserRepository userRepository,
            IndustryReportRepository reportRepository,
            IndustryReviewRepository reviewRepository,
            DtoMapper mapper
    ) {
        this.collaborationRepository = collaborationRepository;
        this.chatRepository = chatRepository;
        this.messageRepository = messageRepository;
        this.workRepository = workRepository;
        this.problemRepository = problemRepository;
        this.userRepository = userRepository;
        this.reportRepository = reportRepository;
        this.reviewRepository = reviewRepository;
        this.mapper = mapper;
    }

    @Transactional
    public CollaborationDto chooseIndustry(UserEntity student, CollaborationRequest req) {
        String choice = TextValidation.trim(req.choice());
        if (!DomainConstants.COLLAB_ACCEPTED.equals(choice) && !DomainConstants.COLLAB_REJECTED.equals(choice)) {
            throw ApiException.badRequest("Choice must be Accepted or Rejected");
        }

        ProblemEntity problem = problemRepository.findById(req.problemId())
                .orElseThrow(() -> ApiException.notFound("Problem not found"));
        UserEntity industry = userRepository.findById(req.industryId())
                .filter(u -> DomainConstants.ROLE_INDUSTRY.equals(u.getRole()) && !u.isRemoved())
                .orElseThrow(() -> ApiException.notFound("Industry partner not found"));

        if (!workRepository.existsByProblemIdAndStudentId(problem.getId(), student.getId())) {
            throw ApiException.badRequest("Click Interested on this problem before managing industry collaborations");
        }

        CollaborationEntity collab = collaborationRepository
                .findByProblemIdAndStudentIdAndIndustryId(problem.getId(), student.getId(), industry.getId())
                .orElseGet(() -> {
                    CollaborationEntity c = new CollaborationEntity();
                    c.setId(TextValidation.generateId("col"));
                    c.setProblemId(problem.getId());
                    c.setStudentId(student.getId());
                    c.setIndustryId(industry.getId());
                    return c;
                });

        collab.setChoice(choice);
        collab.setUpdatedAt(Instant.now());
        collaborationRepository.save(collab);

        String chatId = null;
        if (DomainConstants.COLLAB_ACCEPTED.equals(choice)) {
            ChatEntity chat = chatRepository
                    .findByProblemIdAndStudentIdAndIndustryId(problem.getId(), student.getId(), industry.getId())
                    .orElseGet(() -> {
                        ChatEntity ch = new ChatEntity();
                        ch.setId(TextValidation.generateId("chat"));
                        ch.setProblemId(problem.getId());
                        ch.setStudentId(student.getId());
                        ch.setIndustryId(industry.getId());
                        ch.setCreatedAt(Instant.now());
                        return chatRepository.save(ch);
                    });
            chatId = chat.getId();
        }

        return new CollaborationDto(
                collab.getId(),
                problem.getId(),
                problem.getTitle(),
                problem.getCategory(),
                student.getId(),
                mapper.displayUserName(student, "Student"),
                student.isRemoved(),
                industry.getId(),
                mapper.displayIndustryName(industry, "Industry"),
                industry.isRemoved(),
                collab.getChoice(),
                collab.getUpdatedAt(),
                chatId
        );
    }

    @Transactional
    public void undoRejection(UserEntity student, String problemId, String industryId) {
        CollaborationEntity collab = collaborationRepository
                .findByProblemIdAndStudentIdAndIndustryId(problemId, student.getId(), industryId)
                .orElseThrow(() -> ApiException.notFound("Collaboration preference not found"));
        if (!DomainConstants.COLLAB_REJECTED.equals(collab.getChoice())) {
            throw ApiException.badRequest("Only rejected preferences can be undone");
        }
        collaborationRepository.delete(collab);
    }

    @Transactional(readOnly = true)
    public List<ChatDto> listMyChats(UserEntity user) {
        List<ChatEntity> chats = switch (user.getRole()) {
            case DomainConstants.ROLE_STUDENT -> chatRepository.findByStudentIdOrderByCreatedAtDesc(user.getId());
            case DomainConstants.ROLE_INDUSTRY -> chatRepository.findByIndustryIdOrderByCreatedAtDesc(user.getId());
            default -> throw ApiException.forbidden("Only students and industry partners have personal chats");
        };
        Map<String, UserEntity> users = loadUsersMap();
        Map<String, ProblemEntity> problems = loadProblemsMap();
        return chats.stream()
                .map(c -> toChatDto(c, problems.get(c.getProblemId()), users.get(c.getStudentId()), users.get(c.getIndustryId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public ChatDto getChat(UserEntity user, String chatId) {
        ChatEntity chat = chatRepository.findById(chatId)
                .orElseThrow(() -> ApiException.notFound("Chat not found"));

        boolean allowed = DomainConstants.ROLE_ADMIN.equals(user.getRole())
                || user.getId().equals(chat.getStudentId())
                || user.getId().equals(chat.getIndustryId());
        if (!allowed) {
            throw ApiException.forbidden("You do not have access to this chat");
        }

        ProblemEntity problem = problemRepository.findById(chat.getProblemId()).orElse(null);
        UserEntity student = userRepository.findById(chat.getStudentId()).orElse(null);
        UserEntity industry = userRepository.findById(chat.getIndustryId()).orElse(null);
        return toChatDto(chat, problem, student, industry);
    }

    @Transactional
    public ChatMessageDto sendMessage(UserEntity sender, String chatId, SendMessageRequest req) {
        ChatEntity chat = chatRepository.findById(chatId)
                .orElseThrow(() -> ApiException.notFound("Chat not found"));

        if (!sender.getId().equals(chat.getStudentId()) && !sender.getId().equals(chat.getIndustryId())) {
            throw ApiException.forbidden("Only chat participants can send messages");
        }

        String text = TextValidation.trim(req.text());
        if (text.isEmpty()) {
            throw ApiException.badRequest("Message cannot be empty");
        }
        if (text.length() > 500) {
            throw ApiException.badRequest("Message cannot exceed 500 characters");
        }

        ChatMessageEntity msg = new ChatMessageEntity();
        msg.setId(TextValidation.generateId("msg"));
        msg.setChatId(chatId);
        msg.setSenderId(sender.getId());
        msg.setText(text);
        msg.setSentAt(Instant.now());
        messageRepository.save(msg);

        return new ChatMessageDto(msg.getId(), msg.getChatId(), msg.getSenderId(), msg.getText(), msg.getSentAt());
    }

    @Transactional(readOnly = true)
    public List<IndustryReportDto> getMyReports(UserEntity student) {
        Map<String, UserEntity> users = loadUsersMap();
        return reportRepository.findByStudentIdOrderByCreatedAtDesc(student.getId()).stream()
                .map(r -> mapper.toReportDto(r, student, users.get(r.getIndustryId())))
                .toList();
    }

    @Transactional
    public IndustryReportDto submitReport(UserEntity student, CreateReportRequest req) {
        String reason = TextValidation.trim(req.reason());
        if (!DomainConstants.REPORT_REASONS.contains(reason)) {
            throw ApiException.badRequest("Please select a valid report reason");
        }

        String details = TextValidation.trim(req.details());
        if (details.length() < 20 || details.length() > 500) {
            throw ApiException.badRequest("Details must be between 20 and 500 characters");
        }

        UserEntity industry = userRepository.findById(req.industryId())
                .filter(u -> DomainConstants.ROLE_INDUSTRY.equals(u.getRole()))
                .orElseThrow(() -> ApiException.notFound("Industry partner not found"));

        if (!problemRepository.existsById(req.problemId())) {
            throw ApiException.notFound("Problem not found");
        }

        String collabId = collaborationRepository
                .findByProblemIdAndStudentIdAndIndustryId(req.problemId(), student.getId(), industry.getId())
                .map(CollaborationEntity::getId)
                .orElse(null);

        if (collabId != null && reportRepository.existsByStudentIdAndCollaborationIdAndStatus(
                student.getId(), collabId, DomainConstants.REPORT_PENDING)) {
            throw ApiException.conflict("You already have a pending report for this collaboration");
        }

        IndustryReportEntity report = new IndustryReportEntity();
        report.setId(TextValidation.generateId("rep"));
        report.setStudentId(student.getId());
        report.setIndustryId(industry.getId());
        report.setCollaborationId(collabId);
        report.setProblemId(req.problemId());
        report.setReason(reason);
        report.setDetails(details);
        report.setStatus(DomainConstants.REPORT_PENDING);
        report.setCreatedAt(Instant.now());
        reportRepository.save(report);

        return mapper.toReportDto(report, student, industry);
    }

    @Transactional(readOnly = true)
    public IndustryReviewsResponse getIndustryReviews(String industryId) {
        UserEntity industry = userRepository.findById(industryId)
                .filter(u -> DomainConstants.ROLE_INDUSTRY.equals(u.getRole()))
                .orElseThrow(() -> ApiException.notFound("Industry partner not found"));
        Map<String, UserEntity> users = loadUsersMap();
        List<IndustryReviewDto> reviews = reviewRepository.findByIndustryIdOrderByUpdatedAtDesc(industryId).stream()
                .map(r -> mapper.toReviewDto(r, users.get(r.getStudentId()), industry))
                .toList();
        return new IndustryReviewsResponse(mapper.getIndustryRatingSummary(industryId), reviews);
    }

    @Transactional
    public IndustryReviewDto upsertReview(UserEntity student, String industryId, UpsertReviewRequest req) {
        UserEntity industry = userRepository.findById(industryId)
                .filter(u -> DomainConstants.ROLE_INDUSTRY.equals(u.getRole()) && !u.isRemoved())
                .orElseThrow(() -> ApiException.notFound("Industry partner not found"));

        boolean collaborated = collaborationRepository.existsByStudentIdAndIndustryIdAndChoice(
                student.getId(), industryId, DomainConstants.COLLAB_ACCEPTED);
        if (!collaborated) {
            throw ApiException.forbidden("You can only review an industry partner you collaborated with");
        }

        String reviewText = TextValidation.trim(req.reviewText());
        if (reviewText.length() > 300) {
            throw ApiException.badRequest("Review cannot exceed 300 characters");
        }

        Instant now = Instant.now();
        IndustryReviewEntity review = reviewRepository.findByIndustryIdAndStudentId(industryId, student.getId())
                .orElseGet(() -> {
                    IndustryReviewEntity r = new IndustryReviewEntity();
                    r.setId(TextValidation.generateId("rev"));
                    r.setIndustryId(industryId);
                    r.setStudentId(student.getId());
                    r.setCreatedAt(now);
                    return r;
                });
        review.setRating((short) req.rating());
        review.setReviewText(reviewText.isEmpty() ? null : reviewText);
        review.setUpdatedAt(now);
        reviewRepository.save(review);

        return mapper.toReviewDto(review, student, industry);
    }

    public ChatDto toChatDto(ChatEntity c, ProblemEntity p, UserEntity student, UserEntity industry) {
        List<ChatMessageDto> messages = messageRepository.findByChatIdOrderBySentAtAsc(c.getId()).stream()
                .map(m -> new ChatMessageDto(m.getId(), m.getChatId(), m.getSenderId(), m.getText(), m.getSentAt()))
                .toList();

        String collabId = collaborationRepository
                .findByProblemIdAndStudentIdAndIndustryId(c.getProblemId(), c.getStudentId(), c.getIndustryId())
                .map(CollaborationEntity::getId)
                .orElse(null);

        return new ChatDto(
                c.getId(),
                c.getProblemId(),
                p != null ? p.getTitle() : "Problem",
                p != null ? p.getCategory() : "",
                c.getStudentId(),
                mapper.displayUserName(student, "Student"),
                student != null && !student.isRemoved() ? student.getDepartment() : null,
                student != null && student.isRemoved(),
                c.getIndustryId(),
                mapper.displayIndustryName(industry, "Industry"),
                mapper.displayUserName(industry, "Industry Partner"),
                industry != null && industry.getIndustryFields() != null ? List.copyOf(industry.getIndustryFields()) : List.of(),
                industry != null && industry.isRemoved(),
                mapper.getIndustryRatingSummary(c.getIndustryId()),
                collabId,
                messages
        );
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
