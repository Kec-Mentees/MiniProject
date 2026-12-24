package com.civicsolve.controller;

import com.civicsolve.dto.Dtos.AuthResponse;
import com.civicsolve.dto.Dtos.CollegeOptionDto;
import com.civicsolve.dto.Dtos.LoginRequest;
import com.civicsolve.dto.Dtos.SignupRequest;
import com.civicsolve.dto.Dtos.UserProfileDto;
import com.civicsolve.security.CurrentUserService;
import com.civicsolve.service.AuthService;
import com.civicsolve.service.CollegeDirectoryService;
import com.civicsolve.service.DtoMapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService authService;
    private final CollegeDirectoryService collegeDirectoryService;
    private final CurrentUserService currentUserService;
    private final DtoMapper mapper;

    public AuthController(
            AuthService authService,
            CollegeDirectoryService collegeDirectoryService,
            CurrentUserService currentUserService,
            DtoMapper mapper
    ) {
        this.authService = authService;
        this.collegeDirectoryService = collegeDirectoryService;
        this.currentUserService = currentUserService;
        this.mapper = mapper;
    }

    @GetMapping("/colleges")
    public List<CollegeOptionDto> colleges() {
        return collegeDirectoryService.listColleges();
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody SignupRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.signup(request));
    }

    @GetMapping("/me")
    public UserProfileDto me() {
        return mapper.toUserProfile(currentUserService.requireUser());
    }
}
