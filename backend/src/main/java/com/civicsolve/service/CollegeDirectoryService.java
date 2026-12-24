package com.civicsolve.service;

import com.civicsolve.dto.Dtos.CollegeOptionDto;
import com.civicsolve.util.TextValidation;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Service
public class CollegeDirectoryService {
    private final Map<String, CollegeOptionDto> collegesByNormalizedName;

    public CollegeDirectoryService() {
        this.collegesByNormalizedName = loadDirectory();
    }

    public List<CollegeOptionDto> listColleges() {
        return List.copyOf(collegesByNormalizedName.values());
    }

    public Optional<CollegeOptionDto> findByName(String name) {
        return Optional.ofNullable(collegesByNormalizedName.get(normalize(name)));
    }

    public boolean isValidEmailForCollege(String name, String email) {
        String normalizedEmail = TextValidation.trim(email).toLowerCase(Locale.ROOT);
        return findByName(name)
                .map(college -> college.emailDomains().stream()
                        .anyMatch(domain -> normalizedEmail.endsWith("@" + domain)))
                .orElse(false);
    }

    private Map<String, CollegeOptionDto> loadDirectory() {
        InputStream resource = CollegeDirectoryService.class.getResourceAsStream("/college-directory.tsv");
        if (resource == null) {
            throw new IllegalStateException("College directory resource is missing");
        }

        Map<String, CollegeOptionDto> colleges = new LinkedHashMap<>();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(resource, StandardCharsets.UTF_8))) {
            String line;
            int lineNumber = 0;
            while ((line = reader.readLine()) != null) {
                lineNumber++;
                if (line.isBlank() || line.startsWith("#")) continue;

                String[] fields = line.split("\\t", -1);
                if (fields.length != 2 || fields[0].isBlank() || fields[1].isBlank()) {
                    throw new IllegalStateException("Invalid college directory row at line " + lineNumber);
                }

                String name = fields[0].trim();
                List<String> domains = new ArrayList<>();
                for (String value : fields[1].split(",")) {
                    String domain = value.trim().toLowerCase(Locale.ROOT);
                    if (domain.isEmpty() || !TextValidation.isValidEmail("student@" + domain)) {
                        throw new IllegalStateException("Invalid email domain in college directory at line " + lineNumber);
                    }
                    if (!domains.contains(domain)) domains.add(domain);
                }

                String key = normalize(name);
                CollegeOptionDto option = new CollegeOptionDto(name, List.copyOf(domains));
                if (colleges.putIfAbsent(key, option) != null) {
                    throw new IllegalStateException("Duplicate college name in directory at line " + lineNumber);
                }
            }
        } catch (IOException e) {
            throw new IllegalStateException("Could not read the college directory", e);
        }
        if (colleges.isEmpty()) {
            throw new IllegalStateException("College directory contains no entries");
        }
        return Collections.unmodifiableMap(new LinkedHashMap<>(colleges));
    }

    private String normalize(String value) {
        return TextValidation.trim(value).toLowerCase(Locale.ROOT);
    }
}
