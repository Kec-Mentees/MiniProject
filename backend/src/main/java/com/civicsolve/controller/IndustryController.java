package com.civicsolve.controller;

import com.civicsolve.dto.Dtos.*;
import com.civicsolve.security.CurrentUserService;
import com.civicsolve.service.CollaborationChatService;
import com.civicsolve.service.ProblemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class IndustryController {
    private final ProblemService problemService;
    private final CollaborationChatService collaborationChatService;
    private final CurrentUserService currentUserService;

    public IndustryController(
            ProblemService problemService,
            CollaborationChatService collaborationChatService,
            CurrentUserService currentUserService
    ) {
        this.problemService = problemService;
        this.collaborationChatService = collaborationChatService;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/industry/suggestions/mine")
    public List<IndustrySuggestionDto> mySuggestions() {
        return problemService.getMySuggestions(currentUserService.requireUser());
    }

    @PostMapping("/suggestions")
    public ResponseEntity<IndustrySuggestionDto> createSuggestion(@Valid @RequestBody CreateSuggestionRequest request) {
        IndustrySuggestionDto created = problemService.createSuggestion(currentUserService.requireUser(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/industries/{industryId}/reviews")
    public IndustryReviewsResponse getReviews(@PathVariable String industryId) {
        return collaborationChatService.getIndustryReviews(industryId);
    }

    @PutMapping("/industries/{industryId}/reviews")
    public IndustryReviewDto upsertReview(
            @PathVariable String industryId,
            @Valid @RequestBody UpsertReviewRequest request
    ) {
        return collaborationChatService.upsertReview(currentUserService.requireUser(), industryId, request);
    }
}
