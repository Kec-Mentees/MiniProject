package com.civicsolve.config;

import java.util.List;
import java.util.Map;
import java.util.Set;

public final class DomainConstants {
    private DomainConstants() {}

    public static final String ROLE_CITIZEN = "citizen";
    public static final String ROLE_ADMIN = "admin";
    public static final String ROLE_STUDENT = "student";
    public static final String ROLE_INDUSTRY = "industry";

    public static final String COLLEGE_KONGU = "Kongu Engineering College";
    public static final String COLLEGE_OTHER = "__other__";
    public static final String COLLEGE_STATUS_NOT_REQUIRED = "not_required";
    public static final String COLLEGE_STATUS_PENDING = "pending";
    public static final String COLLEGE_STATUS_VERIFIED = "verified";
    public static final String COLLEGE_STATUS_REJECTED = "rejected";

    public static final String STATUS_PENDING = "Pending";
    public static final String STATUS_APPROVED = "Approved";
    public static final String STATUS_REJECTED = "Rejected";

    public static final String WORK_IN_PROGRESS = "In Progress";
    public static final String WORK_COMPLETED = "Completed";

    public static final String COLLAB_ACCEPTED = "Accepted";
    public static final String COLLAB_REJECTED = "Rejected";

    public static final String REPORT_PENDING = "pending";
    public static final String REPORT_RESOLVED = "resolved";
    public static final String REPORT_DISMISSED = "dismissed";

    public static final double INDIA_MIN_LAT = 6.5;
    public static final double INDIA_MAX_LAT = 37.6;
    public static final double INDIA_MIN_LNG = 68.1;
    public static final double INDIA_MAX_LNG = 97.4;

    public static final Set<String> PROBLEM_CATEGORIES = Set.of(
            "Road & Infrastructure",
            "Water & Drainage",
            "Waste Management",
            "Public Safety",
            "Environment",
            "Public Transport",
            "Public Facilities"
    );

    public static final Set<String> DEPARTMENTS = Set.of(
            "Civil",
            "ECE",
            "Mech",
            "CSE",
            "EEE",
            "IT",
            "Computer Technology",
            "MCA"
    );

    public static final Map<String, List<String>> DEPARTMENT_CATEGORIES = Map.of(
            "Civil", List.of("Road & Infrastructure", "Water & Drainage", "Public Facilities"),
            "ECE", List.of("Public Safety", "Public Transport"),
            "Mech", List.of("Waste Management", "Public Transport"),
            "CSE", List.of("Public Safety", "Public Transport"),
            "EEE", List.of("Public Safety", "Environment", "Public Facilities"),
            "IT", List.of("Waste Management", "Public Facilities"),
            "Computer Technology", List.of("Environment"),
            "MCA", List.of("Environment")
    );

    public static final Set<String> REJECT_REASONS = Set.of(
            "Duplicate problem",
            "Personal issue, not area-level",
            "Description unclear",
            "Photo not relevant",
            "Wrong location",
            "Inappropriate content"
    );

    public static final Set<String> REPORT_REASONS = Set.of(
            "Unprofessional behavior",
            "Asking for money or fees",
            "Not responding or ghosting",
            "Misusing my work or ideas",
            "Inappropriate messages",
            "Other"
    );
}
