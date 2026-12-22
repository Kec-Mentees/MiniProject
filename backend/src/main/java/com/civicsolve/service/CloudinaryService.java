package com.civicsolve.service;

import com.civicsolve.config.AppProperties;
import com.civicsolve.dto.Dtos.UploadResponseDto;
import com.civicsolve.exception.ApiException;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class CloudinaryService {
    private static final long MAX_PHOTO_BYTES = 5L * 1024 * 1024;
    private static final long MAX_PROJECT_BYTES = 10L * 1024 * 1024;
    private static final Set<String> PHOTO_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final List<String> PROJECT_EXTS = List.of(".pdf", ".zip", ".pptx", ".docx");
    private static final Set<String> PROJECT_TYPES = Set.of(
            "application/pdf",
            "application/zip",
            "application/x-zip-compressed",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    private final AppProperties.Cloudinary config;
    private final RestClient restClient;

    public CloudinaryService(AppProperties appProperties) {
        this.config = appProperties.cloudinary();
        this.restClient = RestClient.create("https://api.cloudinary.com/v1_1");
    }

    public boolean isConfigured() {
        return config != null && config.isConfigured();
    }

    public UploadResponseDto uploadPhoto(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("Photo file is required");
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        if (!PHOTO_TYPES.contains(contentType)) {
            throw ApiException.badRequest("Only JPG, PNG, or WEBP images are allowed");
        }
        if (file.getSize() > MAX_PHOTO_BYTES) {
            throw ApiException.badRequest("Photo size must be 5 MB or less");
        }
        return uploadToCloudinary(file, "image", "civicsolve/problems");
    }

    public UploadResponseDto uploadProjectFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("Project file is required");
        }
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        boolean validExt = PROJECT_EXTS.stream().anyMatch(name::endsWith);
        if (!validExt && !PROJECT_TYPES.contains(contentType)) {
            throw ApiException.badRequest("Only PDF, ZIP, PPTX, or DOCX files are allowed");
        }
        if (file.getSize() > MAX_PROJECT_BYTES) {
            throw ApiException.badRequest("File size must be 10 MB or less");
        }
        return uploadToCloudinary(file, "raw", "civicsolve/projects");
    }

    @SuppressWarnings("unchecked")
    private UploadResponseDto uploadToCloudinary(MultipartFile file, String resourceType, String folder) {
        if (!isConfigured()) {
            throw ApiException.unavailable(
                    "Backend Cloudinary upload is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.");
        }
        try {
            long timestamp = Instant.now().getEpochSecond();
            String paramsToSign = "folder=" + folder + "&timestamp=" + timestamp + config.apiSecret();
            String signature = sha1Hex(paramsToSign);

            byte[] bytes = file.getBytes();
            String safeFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload";
            ByteArrayResource resource = new ByteArrayResource(bytes) {
                @Override
                public String getFilename() {
                    return safeFilename;
                }
            };

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", resource);
            body.add("api_key", config.apiKey());
            body.add("timestamp", String.valueOf(timestamp));
            body.add("folder", folder);
            body.add("signature", signature);

            Map<String, Object> response = restClient.post()
                    .uri("/{cloudName}/{resourceType}/upload", config.cloudName(), resourceType)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (response == null || response.get("secure_url") == null) {
                throw ApiException.unavailable("Cloudinary did not return a valid upload URL");
            }

            return new UploadResponseDto(
                    String.valueOf(response.get("secure_url")),
                    response.get("public_id") != null ? String.valueOf(response.get("public_id")) : null,
                    safeFilename,
                    file.getContentType(),
                    file.getSize(),
                    "cloudinary"
            );
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw ApiException.unavailable("Cloudinary upload failed. Please try again.");
        }
    }

    private String sha1Hex(String input) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-1");
        byte[] digest = md.digest(input.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(digest);
    }
}
