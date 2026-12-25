package com.civicsolve.service;

import com.civicsolve.config.DomainConstants;
import com.civicsolve.dto.Dtos.AuthResponse;
import com.civicsolve.dto.Dtos.CollegeOptionDto;
import com.civicsolve.dto.Dtos.LoginRequest;
import com.civicsolve.dto.Dtos.SignupRequest;
import com.civicsolve.exception.ApiException;
import com.civicsolve.model.UserEntity;
import com.civicsolve.repository.UserRepository;
import com.civicsolve.security.JwtTokenService;
import com.civicsolve.util.EmailDomainValidator;
import com.civicsolve.util.TextValidation;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;
    private final DtoMapper mapper;
    private final CollegeDirectoryService collegeDirectoryService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenService jwtTokenService,
            DtoMapper mapper,
            CollegeDirectoryService collegeDirectoryService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
        this.mapper = mapper;
        this.collegeDirectoryService = collegeDirectoryService;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String email = TextValidation.trim(req.email()).toLowerCase();
        String role = TextValidation.trim(req.role()).toLowerCase();
        if (!TextValidation.isValidEmail(email)) {
            throw ApiException.badRequest("Enter a valid email address.");
        }
        if (requiresMailProviderValidation(role) && !EmailDomainValidator.hasMailRouting(email)) {
            throw ApiException.badRequest("Enter a valid email address.");
        }

        UserEntity user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> ApiException.unauthorized("Invalid credentials"));

        if (user.isRemoved()) {
            throw ApiException.forbidden("This account has been removed by the admin");
        }

        if (!user.getRole().equalsIgnoreCase(role)
                || !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw ApiException.unauthorized("Invalid credentials");
        }

        String token = jwtTokenService.generateToken(user);
        return new AuthResponse(token, "Bearer", jwtTokenService.getExpirationSeconds(), mapper.toUserProfile(user));
    }

    @Transactional
    public AuthResponse signup(SignupRequest req) {
        String role = TextValidation.trim(req.role()).toLowerCase();
        if (DomainConstants.ROLE_ADMIN.equals(role)) {
            throw ApiException.forbidden("Admin signup is not allowed");
        }
        if (!List.of(DomainConstants.ROLE_CITIZEN, DomainConstants.ROLE_STUDENT, DomainConstants.ROLE_INDUSTRY).contains(role)) {
            throw ApiException.badRequest("Invalid role selected");
        }

        String name = TextValidation.trim(req.name());
        if (!TextValidation.isValidName(name)) {
            throw ApiException.badRequest("Name must be 3–50 characters (letters, spaces, and dots only)");
        }

        String email = TextValidation.trim(req.email()).toLowerCase();
        if (!TextValidation.isValidEmail(email)) {
            throw ApiException.badRequest("Enter a valid email address.");
        }
        if (requiresMailProviderValidation(role) && !EmailDomainValidator.hasMailRouting(email)) {
            throw ApiException.badRequest("Enter a valid email address.");
        }

        String phone = TextValidation.trim(req.phone());
        if (!TextValidation.isValidPhone(phone)) {
            throw ApiException.badRequest("Phone must be 10 digits starting with 6, 7, 8, or 9");
        }

        if (!TextValidation.isValidPassword(req.password())) {
            throw ApiException.badRequest("Min 8 characters with at least 1 letter, 1 number, and no spaces");
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists");
        }
        if (userRepository.existsByPhone(phone)) {
            throw ApiException.conflict("This phone number is already registered");
        }

        UserEntity user = new UserEntity();
        user.setId(TextValidation.generateId("usr"));
        user.setName(name);
        user.setEmail(email);
        user.setPhone(phone);
        user.setRole(role);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRemoved(false);
        user.setCreatedAt(Instant.now());

        if (DomainConstants.ROLE_STUDENT.equals(role)) {
            String dept = TextValidation.trim(req.department());
            if (!DomainConstants.DEPARTMENTS.contains(dept)) {
                throw ApiException.badRequest("Please select a valid department");
            }
            user.setDepartment(dept);
            String college = TextValidation.trim(req.college());
            Optional<CollegeOptionDto> selectedCollege = collegeDirectoryService.findByName(college);
            if (selectedCollege.isPresent()) {
                CollegeOptionDto option = selectedCollege.get();
                if (!collegeDirectoryService.isValidEmailForCollege(option.name(), email)) {
                    String domains = option.emailDomains().stream()
                            .map(domain -> "@" + domain)
                            .reduce((first, next) -> first + " or " + next)
                            .orElse("an institutional email domain");
                    throw ApiException.badRequest("Use an email ending in " + domains);
                }
                user.setCollegeName(option.name());
                user.setCollegeVerificationStatus(DomainConstants.COLLEGE_STATUS_VERIFIED);
            } else if (DomainConstants.COLLEGE_OTHER.equals(college)) {
                String requestedCollegeName = TextValidation.trim(req.requestedCollegeName());
                String requestedCollegeEmail = TextValidation.trim(req.requestedCollegeEmail()).toLowerCase();
                if (requestedCollegeName.length() < 2 || requestedCollegeName.length() > 120
                        || DomainConstants.COLLEGE_KONGU.equalsIgnoreCase(requestedCollegeName)
                        || collegeDirectoryService.findByName(requestedCollegeName).isPresent()) {
                    throw ApiException.badRequest("Enter a valid college name");
                }
                if (!TextValidation.isValidEmail(requestedCollegeEmail)) {
                    throw ApiException.badRequest("Enter a valid college email address");
                }
                user.setCollegeVerificationStatus(DomainConstants.COLLEGE_STATUS_PENDING);
                user.setCollegeRequestName(requestedCollegeName);
                user.setCollegeRequestEmail(requestedCollegeEmail);
            } else {
                throw ApiException.badRequest("Please select a valid college");
            }
        } else if (DomainConstants.ROLE_INDUSTRY.equals(role)) {
            String company = TextValidation.trim(req.companyName());
            if (company.length() < 3 || company.length() > 120) {
                throw ApiException.badRequest("Company name must be between 3 and 120 characters");
            }
            List<String> fields = req.industryFields() == null ? List.of() :
                    req.industryFields().stream().map(TextValidation::trim).distinct().toList();
            if (fields.isEmpty() || fields.stream().anyMatch(f -> !DomainConstants.PROBLEM_CATEGORIES.contains(f))) {
                throw ApiException.badRequest("Select at least one valid industry field");
            }
            user.setCompanyName(company);
            user.setIndustryFields(new ArrayList<>(fields));
        }

        userRepository.save(user);
        String token = jwtTokenService.generateToken(user);
        return new AuthResponse(token, "Bearer", jwtTokenService.getExpirationSeconds(), mapper.toUserProfile(user));
    }

    private boolean requiresMailProviderValidation(String role) {
        return DomainConstants.ROLE_CITIZEN.equals(role) || DomainConstants.ROLE_INDUSTRY.equals(role);
    }
}
