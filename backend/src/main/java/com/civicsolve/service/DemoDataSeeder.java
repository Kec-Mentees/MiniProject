package com.civicsolve.service;

import com.civicsolve.config.AppProperties;
import com.civicsolve.config.DomainConstants;
import com.civicsolve.model.*;
import com.civicsolve.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * Optional dev-only demo data seeder.
 * Disabled by default (APP_SEED_ENABLED=false) and requires explicit passwords via env vars
 * so no weak or hard-coded credentials are ever introduced in production.
 */
@Component
public class DemoDataSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final AppProperties appProperties;
    private final UserRepository userRepository;
    private final ProblemRepository problemRepository;
    private final StudentWorkRepository workRepository;
    private final ProjectRepository projectRepository;
    private final SuggestionRepository suggestionRepository;
    private final CollaborationRepository collaborationRepository;
    private final ChatRepository chatRepository;
    private final ChatMessageRepository messageRepository;
    private final IndustryReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoDataSeeder(
            AppProperties appProperties,
            UserRepository userRepository,
            ProblemRepository problemRepository,
            StudentWorkRepository workRepository,
            ProjectRepository projectRepository,
            SuggestionRepository suggestionRepository,
            CollaborationRepository collaborationRepository,
            ChatRepository chatRepository,
            ChatMessageRepository messageRepository,
            IndustryReviewRepository reviewRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.appProperties = appProperties;
        this.userRepository = userRepository;
        this.problemRepository = problemRepository;
        this.workRepository = workRepository;
        this.projectRepository = projectRepository;
        this.suggestionRepository = suggestionRepository;
        this.collaborationRepository = collaborationRepository;
        this.chatRepository = chatRepository;
        this.messageRepository = messageRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        AppProperties.Seed seed = appProperties.seed();
        if (seed == null || !seed.enabled()) {
            return;
        }
        if (userRepository.count() > 0) {
            return;
        }
        if (isBlank(seed.adminPassword()) || isBlank(seed.demoPassword())) {
            log.warn("APP_SEED_ENABLED=true but APP_SEED_ADMIN_PASSWORD or APP_SEED_DEMO_PASSWORD is blank; skipping demo seed.");
            return;
        }

        String adminHash = passwordEncoder.encode(seed.adminPassword());
        String demoHash = passwordEncoder.encode(seed.demoPassword());

        // Core demo accounts
        saveUser("usr-admin-1", "CivicSolve Admin", seed.adminEmail().toLowerCase(), adminHash, "9000000001", DomainConstants.ROLE_ADMIN, null, null, List.of(), "2026-01-01T08:00:00Z");

        saveUser("usr-cit-1", "Aarav Sharma", "citizen1@test.com", demoHash, "9876543210", DomainConstants.ROLE_CITIZEN, null, null, List.of(), "2026-01-05T09:15:00Z");
        saveUser("usr-cit-2", "Priya Nair", "citizen2@test.com", demoHash, "9876543211", DomainConstants.ROLE_CITIZEN, null, null, List.of(), "2026-01-06T10:20:00Z");
        saveUser("usr-cit-3", "Rohan Kulkarni", "citizen3@test.com", demoHash, "9876543212", DomainConstants.ROLE_CITIZEN, null, null, List.of(), "2026-01-07T11:10:00Z");
        saveUser("usr-cit-4", "Meena Iyer", "citizen4@test.com", demoHash, "9876543213", DomainConstants.ROLE_CITIZEN, null, null, List.of(), "2026-01-08T14:00:00Z");

        saveUser("usr-stu-1", "Siddharth Rao", "civil@test.com", demoHash, "8765432101", DomainConstants.ROLE_STUDENT, "Civil", null, List.of(), "2026-01-04T09:00:00Z");
        saveUser("usr-stu-2", "Neha Choudhary", "civil2@test.com", demoHash, "8765432102", DomainConstants.ROLE_STUDENT, "Civil", null, List.of(), "2026-01-04T09:30:00Z");
        saveUser("usr-stu-3", "Arjun Krishnan", "cse@test.com", demoHash, "8765432103", DomainConstants.ROLE_STUDENT, "CSE", null, List.of(), "2026-01-05T10:00:00Z");
        saveUser("usr-stu-8", "Manish Tiwari", "mech@test.com", demoHash, "8765432108", DomainConstants.ROLE_STUDENT, "Mech", null, List.of(), "2026-01-08T13:00:00Z");

        saveUser("usr-ind-1", "Rajeshwari Sundar", "industry1@test.com", demoHash, "7654321001", DomainConstants.ROLE_INDUSTRY, null, "AquaPure Enviro Tech", List.of("Water & Drainage", "Environment", "Waste Management"), "2026-01-03T08:00:00Z");
        saveUser("usr-ind-2", "Suresh Hegde", "industry2@test.com", demoHash, "7654321002", DomainConstants.ROLE_INDUSTRY, null, "BuildGrid Infra Solutions", List.of("Water & Drainage", "Road & Infrastructure", "Public Facilities"), "2026-01-03T08:30:00Z");
        saveUser("usr-ind-3", "Nandini Kapoor", "industry3@test.com", demoHash, "7654321003", DomainConstants.ROLE_INDUSTRY, null, "GreenCycle Urban Systems", List.of("Waste Management", "Environment", "Public Safety", "Public Transport"), "2026-01-03T09:00:00Z");

        // Sample problems covering Approved, Pending, and Rejected workflows
        saveProblem("prob-1",
                "Pothole detection and road damage analysis for MG Market Road",
                "Road & Infrastructure",
                "Along MG Market Road in Indiranagar Ward 18, Bengaluru, the road surface keeps getting damaged every monsoon and nobody knows the underlying pattern or root cause, affecting around 1,200 daily commuters, delivery riders, and school buses. Surface cracks and deep depressions reappear across lanes without systematic tracking. Civil engineering students can survey the road damage, analyse causes such as poor drainage and heavy traffic load, build a pothole detection and damage mapping tool, and design a durable low-cost road material or surface.",
                "https://placehold.co/640x400/1e293b/f97316?text=MG+Market+Road+Potholes",
                12.9784, 77.6408, "Indiranagar Ward 18, Bengaluru", 1200,
                DomainConstants.STATUS_APPROVED, null, "usr-cit-1",
                "2026-01-15T09:30:00Z", "2026-01-16T11:00:00Z", "usr-admin-1");

        saveProblem("prob-2",
                "Drain flow and overflow alert design for Gandhi Nagar stormwater drain",
                "Water & Drainage",
                "In Gandhi Nagar, Adyar, Chennai, the neighborhood stormwater drain overflows during heavy rain with no early warning system, disrupting nearly 450 residents and ground-floor shops along nearby lanes. Water rises rapidly during monsoon downpours before families can protect property or adjust commute routes. Civil engineering students can analyse stormwater flow and channel capacity across the catchment and design an improved drain or runoff management system alongside a low-cost overflow level alert.",
                "https://placehold.co/640x400/0f172a/38bdf8?text=Stormwater+Drain+Overflow",
                13.0068, 80.2574, "Gandhi Nagar, Adyar, Chennai", 450,
                DomainConstants.STATUS_APPROVED, null, "usr-cit-2",
                "2026-01-17T10:15:00Z", "2026-01-18T09:45:00Z", "usr-admin-1");

        saveProblem("prob-3",
                "Waste segregation and compost solution for Ward 5 vegetable market",
                "Waste Management",
                "Around the Kothrud Ward 5 vegetable market in Pune, a large amount of mixed wet organic trimmings and dry plastic packaging is produced daily with no source-level segregation, affecting roughly 850 residents, vendors, and nearby visitors. Mixed waste ferments quickly and creates odor along pedestrian lanes. Mechanical engineering students can design a compact waste segregation machine, smart bin, or aerobic compost unit, while IT students can build a segregation awareness and waste tracking app.",
                "https://placehold.co/640x400/14532d/22c55e?text=Ward+5+Waste+Segregation",
                18.5074, 73.8077, "Kothrud Ward 5, Pune", 850,
                DomainConstants.STATUS_APPROVED, null, "usr-cit-3",
                "2026-01-19T08:40:00Z", "2026-01-20T10:30:00Z", "usr-admin-1");

        saveProblem("prob-8",
                "Pedestrian Road Damage Analysis Needed Outside Polytechnic Gate",
                "Road & Infrastructure",
                "Along the 400-meter approach road outside the Government Polytechnic gate in Rajajinagar, uneven surface settlement and rough pedestrian edges force hundreds of students and wheelchair users onto the main carriageway during peak hours. Without objective surface-roughness measurements or material evaluations, prioritizing safe pedestrian zones remains difficult. A road damage analysis system using sensor or image mapping, along with a low-cost permeable road material design, is needed to document distress hotspots accurately.",
                "https://placehold.co/640x400/334155/f59e0b?text=Polytechnic+Gate+Footpath",
                12.9982, 77.5530, "Rajajinagar 2nd Block, Bengaluru", 640,
                DomainConstants.STATUS_PENDING, null, "usr-cit-4",
                "2026-02-01T11:25:00Z", null, null);

        saveProblem("prob-10",
                "Private Motion Alarm Needed Only for My Personal Balcony Door",
                "Public Safety",
                "I want a custom smart alarm gadget built specifically for my personal ground-floor apartment balcony door in Flat 4B because I sometimes forget whether I latched my private shoe cabinet at night. Only my individual flat entrance is involved and no public street, shared lane, or neighborhood residents are affected. Please design an indoor chime exclusively for my personal apartment balcony door.",
                "https://placehold.co/640x400/450a0a/ef4444?text=Private+Balcony+Issue",
                26.8467, 80.9462, "Gomti Nagar Flat 4B, Lucknow", 12,
                DomainConstants.STATUS_REJECTED, "Personal issue, not area-level", "usr-cit-4",
                "2026-01-29T19:15:00Z", "2026-01-30T10:05:00Z", "usr-admin-1");

        // Sample works, project, suggestion, collaboration, chat, review
        saveWork("wrk-1", "prob-1", "usr-stu-1", DomainConstants.WORK_COMPLETED, "2026-01-17T09:00:00Z", "2026-01-25T16:00:00Z");
        saveWork("wrk-2", "prob-2", "usr-stu-2", DomainConstants.WORK_IN_PROGRESS, "2026-02-01T10:00:00Z", null);

        ProjectEntity proj = new ProjectEntity();
        proj.setId("proj-1");
        proj.setProblemId("prob-1");
        proj.setStudentId("usr-stu-1");
        proj.setTitle("Low-Cost Plastic-Modified Road Material Design for MG Market Road");
        proj.setDescription("Designed a low-cost recycled-plastic-modified bitumen mix specification tailored for recurring monsoon wear along MG Market Road. Laboratory Marshall stability comparisons against standard asphalt mixes demonstrate improved moisture resistance and reduced stripping under heavy delivery loads, accompanied by cross-slope runoff calculations and an itemized material cost model suitable for local urban road stretches.");
        proj.setFileOriginalName("mg_road_coldmix_spec.pdf");
        proj.setExternalLink("https://github.com/civicsolve-demo/mg-road-coldmix-blueprint");
        proj.setCreatedAt(Instant.parse("2026-01-25T15:50:00Z"));
        projectRepository.save(proj);

        SuggestionEntity sug = new SuggestionEntity();
        sug.setId("sug-1");
        sug.setProblemId("prob-1");
        sug.setIndustryId("usr-ind-2");
        sug.setText("When designing low-cost road materials for MG Market Road, evaluate shredded waste-plastic-modified binder mixes alongside permeable edge shoulder designs so monsoon water drains laterally instead of weakening the pavement sub-base.");
        sug.setCreatedAt(Instant.parse("2026-01-16T14:00:00Z"));
        suggestionRepository.save(sug);

        CollaborationEntity col = new CollaborationEntity();
        col.setId("col-1");
        col.setProblemId("prob-1");
        col.setStudentId("usr-stu-1");
        col.setIndustryId("usr-ind-2");
        col.setChoice(DomainConstants.COLLAB_ACCEPTED);
        col.setUpdatedAt(Instant.parse("2026-01-17T10:00:00Z"));
        collaborationRepository.save(col);

        ChatEntity chat = new ChatEntity();
        chat.setId("chat-1");
        chat.setProblemId("prob-1");
        chat.setStudentId("usr-stu-1");
        chat.setIndustryId("usr-ind-2");
        chat.setCreatedAt(Instant.parse("2026-01-17T10:00:00Z"));
        chatRepository.save(chat);

        saveMessage("msg-1", "chat-1", "usr-stu-1",
                "Hello BuildGrid team! For our low-cost road material design on MG Market Road, what percentage of shredded waste plastic improves moisture resistance best?",
                "2026-01-17T10:05:00Z");
        saveMessage("msg-2", "chat-1", "usr-ind-2",
                "Hi Siddharth! Replacing around 6–8% of bitumen weight with shredded LDPE keeps Marshall stability high without making the mix brittle.",
                "2026-01-17T10:22:00Z");

        IndustryReviewEntity rev = new IndustryReviewEntity();
        rev.setId("rev-1");
        rev.setIndustryId("usr-ind-2");
        rev.setStudentId("usr-stu-1");
        rev.setRating((short) 5);
        rev.setReviewText("Very helpful mentoring on recycled plastic bitumen ratios and moisture testing. Replies were always quick and clear.");
        rev.setCreatedAt(Instant.parse("2026-01-18T10:00:00Z"));
        rev.setUpdatedAt(Instant.parse("2026-01-18T10:00:00Z"));
        reviewRepository.save(rev);

        log.info("CivicSolve demo dataset seeded successfully.");
    }

    private void saveUser(String id, String name, String email, String hash, String phone, String role,
                          String dept, String company, List<String> fields, String createdAt) {
        UserEntity u = new UserEntity();
        u.setId(id);
        u.setName(name);
        u.setEmail(email);
        u.setPasswordHash(hash);
        u.setPhone(phone);
        u.setRole(role);
        u.setDepartment(dept);
        u.setCompanyName(company);
        u.setIndustryFields(fields);
        u.setRemoved(false);
        u.setCreatedAt(Instant.parse(createdAt));
        userRepository.save(u);
    }

    private void saveProblem(String id, String title, String category, String desc, String photoUrl,
                             double lat, double lng, String area, int people, String status,
                             String rejectReason, String citizenId, String createdAt,
                             String verifiedAt, String verifiedBy) {
        ProblemEntity p = new ProblemEntity();
        p.setId(id);
        p.setTitle(title);
        p.setCategory(category);
        p.setDescription(desc);
        p.setPhotoUrl(photoUrl);
        p.setLocationLat(lat);
        p.setLocationLng(lng);
        p.setAreaName(area);
        p.setPeopleAffected(people);
        p.setStatus(status);
        p.setRejectReason(rejectReason);
        p.setCitizenId(citizenId);
        p.setCreatedAt(Instant.parse(createdAt));
        if (verifiedAt != null) p.setVerifiedAt(Instant.parse(verifiedAt));
        p.setVerifiedBy(verifiedBy);
        problemRepository.save(p);
    }

    private void saveWork(String id, String problemId, String studentId, String status, String startedAt, String completedAt) {
        StudentWorkEntity w = new StudentWorkEntity();
        w.setId(id);
        w.setProblemId(problemId);
        w.setStudentId(studentId);
        w.setStatus(status);
        w.setStartedAt(Instant.parse(startedAt));
        if (completedAt != null) w.setCompletedAt(Instant.parse(completedAt));
        workRepository.save(w);
    }

    private void saveMessage(String id, String chatId, String senderId, String text, String sentAt) {
        ChatMessageEntity m = new ChatMessageEntity();
        m.setId(id);
        m.setChatId(chatId);
        m.setSenderId(senderId);
        m.setText(text);
        m.setSentAt(Instant.parse(sentAt));
        messageRepository.save(m);
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
