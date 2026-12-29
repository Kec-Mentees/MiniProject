package com.civicsolve.service;

import com.civicsolve.config.DomainConstants;
import com.civicsolve.dto.Dtos.ProfileUpdateRequest;
import com.civicsolve.dto.Dtos.UserProfileDto;
import com.civicsolve.exception.ApiException;
import com.civicsolve.model.UserEntity;
import com.civicsolve.repository.UserRepository;
import com.civicsolve.util.TextValidation;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
public class ProfileService {
    private static final long MAX_PROFILE_PHOTO_BYTES = 5L * 1024 * 1024;
    private static final Set<String> PROFILE_PHOTO_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final UserRepository userRepository;
    private final DtoMapper mapper;

    public ProfileService(UserRepository userRepository, DtoMapper mapper) {
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    @Transactional
    public UserProfileDto update(UserEntity user, ProfileUpdateRequest request) {
        String name = TextValidation.trim(request.name());
        if (!TextValidation.isValidName(name)) {
            throw ApiException.badRequest("Name must be 3–50 characters (letters, spaces, and dots only)");
        }

        String phone = TextValidation.trim(request.phone());
        if (!TextValidation.isValidPhone(phone)) {
            throw ApiException.badRequest("Phone must be 10 digits starting with 6, 7, 8, or 9");
        }
        if (userRepository.existsByPhoneAndIdNot(phone, user.getId())) {
            throw ApiException.conflict("This phone number is already registered");
        }

        user.setName(name);
        user.setPhone(phone);

        if (DomainConstants.ROLE_STUDENT.equals(user.getRole())) {
            String department = TextValidation.trim(request.department());
            if (!DomainConstants.DEPARTMENTS.contains(department)) {
                throw ApiException.badRequest("Please select a valid department");
            }
            user.setDepartment(department);
        } else if (DomainConstants.ROLE_INDUSTRY.equals(user.getRole())) {
            String companyName = TextValidation.trim(request.companyName());
            if (companyName.length() < 3 || companyName.length() > 120) {
                throw ApiException.badRequest("Company name must be between 3 and 120 characters");
            }
            List<String> fields = request.industryFields() == null ? List.of() :
                    request.industryFields().stream().map(TextValidation::trim).distinct().toList();
            if (fields.isEmpty() || fields.stream().anyMatch(field -> !DomainConstants.PROBLEM_CATEGORIES.contains(field))) {
                throw ApiException.badRequest("Select at least one valid industry field");
            }
            user.setCompanyName(companyName);
            user.getIndustryFields().clear();
            user.getIndustryFields().addAll(new ArrayList<>(fields));
        }

        updateProfilePhoto(user, request);
        return mapper.toUserProfile(userRepository.save(user));
    }

    private void updateProfilePhoto(UserEntity user, ProfileUpdateRequest request) {
        String url = TextValidation.trim(request.profilePhotoUrl());
        if (url.isEmpty()) {
            user.setProfilePhotoUrl(null);
            user.setProfilePhotoPublicId(null);
            user.setProfilePhotoOriginalName(null);
            user.setProfilePhotoMimeType(null);
            user.setProfilePhotoSizeBytes(null);
            return;
        }
        if (!TextValidation.isValidHttpsUrl(url)) {
            throw ApiException.badRequest("Profile photo must be a valid HTTPS URL");
        }
        if (request.profilePhotoSizeBytes() != null
                && (request.profilePhotoSizeBytes() < 0 || request.profilePhotoSizeBytes() > MAX_PROFILE_PHOTO_BYTES)) {
            throw ApiException.badRequest("Profile photo size must be 5 MB or less");
        }
        String mimeType = TextValidation.trim(request.profilePhotoMimeType()).toLowerCase();
        if (!mimeType.isEmpty() && !PROFILE_PHOTO_TYPES.contains(mimeType)) {
            throw ApiException.badRequest("Profile photo must be JPG, PNG, or WEBP");
        }

        user.setProfilePhotoUrl(url);
        user.setProfilePhotoPublicId(emptyToNull(request.profilePhotoPublicId()));
        user.setProfilePhotoOriginalName(emptyToNull(request.profilePhotoOriginalName()));
        user.setProfilePhotoMimeType(emptyToNull(mimeType));
        user.setProfilePhotoSizeBytes(request.profilePhotoSizeBytes());
    }

    private String emptyToNull(String value) {
        String trimmed = TextValidation.trim(value);
        return trimmed.isEmpty() ? null : trimmed;
    }
}
