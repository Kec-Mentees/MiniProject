package com.civicsolve.controller;

import com.civicsolve.dto.Dtos.UploadConfigDto;
import com.civicsolve.dto.Dtos.UploadResponseDto;
import com.civicsolve.service.CloudinaryService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/uploads")
public class UploadController {
    private final CloudinaryService cloudinaryService;

    public UploadController(CloudinaryService cloudinaryService) {
        this.cloudinaryService = cloudinaryService;
    }

    @GetMapping("/config")
    public UploadConfigDto config() {
        return new UploadConfigDto(cloudinaryService.isConfigured());
    }

    @PostMapping("/photo")
    public UploadResponseDto uploadPhoto(@RequestParam("file") MultipartFile file) {
        return cloudinaryService.uploadPhoto(file);
    }

    @PostMapping("/project-file")
    public UploadResponseDto uploadProjectFile(@RequestParam("file") MultipartFile file) {
        return cloudinaryService.uploadProjectFile(file);
    }
}
