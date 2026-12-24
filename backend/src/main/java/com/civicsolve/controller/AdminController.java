package com.civicsolve.controller;

import com.civicsolve.dto.Dtos.*;
import com.civicsolve.security.CurrentUserService;
import com.civicsolve.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    private final AdminService adminService;
    private final CurrentUserService currentUserService;

    public AdminController(AdminService adminService, CurrentUserService currentUserService) {
        this.adminService = adminService;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/dashboard")
    public AdminDashboardDto dashboard() {
        return adminService.getDashboard();
    }

    @GetMapping("/problems")
    public List<ProblemSummaryDto> problems(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search
    ) {
        return adminService.listProblems(status, category, search);
    }

    @PostMapping("/problems/{id}/verify")
    public ProblemSummaryDto verifyProblem(
            @PathVariable String id,
            @Valid @RequestBody VerifyProblemRequest request
    ) {
        return adminService.verifyProblem(currentUserService.requireUser(), id, request);
    }

    @GetMapping("/users")
    public List<AdminUserDto> users(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String search
    ) {
        return adminService.listUsers(role, search);
    }

    @PatchMapping("/users/{id}/college-review")
    public ResponseEntity<Void> reviewStudentCollege(
            @PathVariable String id,
            @Valid @RequestBody CollegeReviewRequest request
    ) {
        adminService.reviewStudentCollege(id, request);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> removeUser(@PathVariable String id) {
        adminService.removeUser(currentUserService.requireUser(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/works")
    public List<StudentWorkDto> works(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search
    ) {
        return adminService.listWorks(status, category, search);
    }

    @GetMapping("/suggestions")
    public List<IndustrySuggestionDto> suggestions(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search
    ) {
        return adminService.listSuggestions(category, search);
    }

    @GetMapping("/collaborations")
    public List<CollaborationDto> collaborations(
            @RequestParam(required = false) String choice,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search
    ) {
        return adminService.listCollaborations(choice, category, search);
    }

    @GetMapping("/chats")
    public List<ChatDto> chats(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search
    ) {
        return adminService.listChats(category, search);
    }

    @GetMapping("/projects")
    public List<ProjectDto> projects() {
        return adminService.listProjects();
    }

    @GetMapping("/reports")
    public List<IndustryReportDto> reports(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search
    ) {
        return adminService.listReports(status, search);
    }

    @PatchMapping("/reports/{id}")
    public IndustryReportDto updateReport(
            @PathVariable String id,
            @Valid @RequestBody UpdateReportRequest request
    ) {
        return adminService.updateReport(currentUserService.requireUser(), id, request);
    }

    @GetMapping("/reviews")
    public List<IndustryReviewDto> reviews(@RequestParam(required = false) String search) {
        return adminService.listReviews(search);
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable String id) {
        adminService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }
}
