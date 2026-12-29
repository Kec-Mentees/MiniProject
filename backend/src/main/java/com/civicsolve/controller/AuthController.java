package com.civicsolve.controller;

import com.civicsolve.dto.Dtos.AuthResponse;
import com.civicsolve.dto.Dtos.CollegeOptionDto;
import com.civicsolve.dto.Dtos.LoginRequest;
import com.civicsolve.dto.Dtos.ProfileUpdateRequest;
import com.civicsolve.dto.Dtos.SignupRequest;
import com.civicsolve.dto.Dtos.SignupOtpResponse;
import com.civicsolve.dto.Dtos.SignupOtpResendRequest;
import com.civicsolve.dto.Dtos.SignupOtpVerifyRequest;
import com.civicsolve.dto.Dtos.UserProfileDto;
import com.civicsolve.security.CurrentUserService;
import com.civicsolve.service.AuthService;
import com.civicsolve.service.CollegeDirectoryService;
import com.civicsolve.service.DtoMapper;
import com.civicsolve.service.ProfileService;
import com.civicsolve.service.SignupOtpService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService authService;
    private final SignupOtpService signupOtpService;
    private final CollegeDirectoryService collegeDirectoryService;
    private final CurrentUserService currentUserService;
    private final DtoMapper mapper;
    private final ProfileService profileService;

    public AuthController(
            AuthService authService,
            SignupOtpService signupOtpService,
            CollegeDirectoryService collegeDirectoryService,
            CurrentUserService currentUserService,
            DtoMapper mapper,
            ProfileService profileService
    ) {
        this.authService = authService;
        this.signupOtpService = signupOtpService;
        this.collegeDirectoryService = collegeDirectoryService;
        this.currentUserService = currentUserService;
        this.mapper = mapper;
        this.profileService = profileService;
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
    public ResponseEntity<SignupOtpResponse> sendSignupOtp(@Valid @RequestBody SignupRequest request) {
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(signupOtpService.sendCode(request));
    }

    @PostMapping("/signup/resend")
    public SignupOtpResponse resendSignupOtp(@Valid @RequestBody SignupOtpResendRequest request) {
        return signupOtpService.resendCode(request.email());
    }

    @PostMapping("/signup/verify")
    public AuthResponse verifySignupOtp(@Valid @RequestBody SignupOtpVerifyRequest request) {
        return signupOtpService.verifyCode(request);
    }

    @GetMapping("/me")
    public UserProfileDto me() {
        return mapper.toUserProfile(currentUserService.requireUser());
    }

    @PutMapping("/me")
    public UserProfileDto updateMe(@Valid @RequestBody ProfileUpdateRequest request) {
        return profileService.update(currentUserService.requireUser(), request);
    }
}
