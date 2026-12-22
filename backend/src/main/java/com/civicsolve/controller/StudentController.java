package com.civicsolve.controller;

import com.civicsolve.dto.Dtos.*;
import com.civicsolve.security.CurrentUserService;
import com.civicsolve.service.ProblemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class StudentController {
    private final ProblemService problemService;
    private final CurrentUserService currentUserService;

    public StudentController(ProblemService problemService, CurrentUserService currentUserService) {
        this.problemService = problemService;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/student/works")
    public List<StudentWorkDto> myWorks() {
        return problemService.getMyWorks(currentUserService.requireUser());
    }

    @GetMapping("/student/projects")
    public List<ProjectDto> myProjects() {
        return problemService.getMyProjects(currentUserService.requireUser());
    }

    @PostMapping("/projects")
    public ResponseEntity<ProjectDto> uploadProject(@Valid @RequestBody CreateProjectRequest request) {
        ProjectDto created = problemService.uploadProject(currentUserService.requireUser(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
