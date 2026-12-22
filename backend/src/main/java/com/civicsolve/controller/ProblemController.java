package com.civicsolve.controller;

import com.civicsolve.dto.Dtos.*;
import com.civicsolve.model.UserEntity;
import com.civicsolve.security.CurrentUserService;
import com.civicsolve.service.ProblemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/problems")
public class ProblemController {
    private final ProblemService problemService;
    private final CurrentUserService currentUserService;

    public ProblemController(ProblemService problemService, CurrentUserService currentUserService) {
        this.problemService = problemService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public List<ProblemSummaryDto> listApproved(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search
    ) {
        return problemService.listApproved(category, search);
    }

    @GetMapping("/mine")
    public List<ProblemSummaryDto> listMine() {
        return problemService.listMine(currentUserService.requireUser());
    }

    @GetMapping("/{id}")
    public ProblemDetailDto getDetail(@PathVariable String id) {
        UserEntity user = currentUserService.getOptionalUser().orElse(null);
        return problemService.getDetail(id, user);
    }

    @PostMapping
    public ResponseEntity<ProblemSummaryDto> create(@Valid @RequestBody CreateProblemRequest request) {
        ProblemSummaryDto created = problemService.createProblem(currentUserService.requireUser(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/{id}/interest")
    public StudentWorkDto expressInterest(@PathVariable String id) {
        return problemService.expressInterest(currentUserService.requireUser(), id);
    }
}
