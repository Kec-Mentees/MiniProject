package com.civicsolve.controller;

import com.civicsolve.dto.Dtos.*;
import com.civicsolve.security.CurrentUserService;
import com.civicsolve.service.CollaborationChatService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class CollaborationChatController {
    private final CollaborationChatService service;
    private final CurrentUserService currentUserService;

    public CollaborationChatController(CollaborationChatService service, CurrentUserService currentUserService) {
        this.service = service;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/collaborations")
    public CollaborationDto chooseIndustry(@Valid @RequestBody CollaborationRequest request) {
        return service.chooseIndustry(currentUserService.requireUser(), request);
    }

    @DeleteMapping("/collaborations")
    public ResponseEntity<Void> undoRejection(
            @RequestParam String problemId,
            @RequestParam String industryId
    ) {
        service.undoRejection(currentUserService.requireUser(), problemId, industryId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/chats")
    public List<ChatDto> listMyChats() {
        return service.listMyChats(currentUserService.requireUser());
    }

    @GetMapping("/chats/{chatId}")
    public ChatDto getChat(@PathVariable String chatId) {
        return service.getChat(currentUserService.requireUser(), chatId);
    }

    @PostMapping("/chats/{chatId}/messages")
    public ResponseEntity<ChatMessageDto> sendMessage(
            @PathVariable String chatId,
            @Valid @RequestBody SendMessageRequest request
    ) {
        ChatMessageDto created = service.sendMessage(currentUserService.requireUser(), chatId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/reports/mine")
    public List<IndustryReportDto> myReports() {
        return service.getMyReports(currentUserService.requireUser());
    }

    @PostMapping("/reports")
    public ResponseEntity<IndustryReportDto> submitReport(@Valid @RequestBody CreateReportRequest request) {
        IndustryReportDto created = service.submitReport(currentUserService.requireUser(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
