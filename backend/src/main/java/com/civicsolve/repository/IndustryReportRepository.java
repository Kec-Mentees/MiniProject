package com.civicsolve.repository;

import com.civicsolve.model.IndustryReportEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IndustryReportRepository extends JpaRepository<IndustryReportEntity, String> {
    List<IndustryReportEntity> findByStudentIdOrderByCreatedAtDesc(String studentId);
    List<IndustryReportEntity> findAllByOrderByCreatedAtDesc();
    boolean existsByStudentIdAndCollaborationIdAndStatus(
            String studentId, String collaborationId, String status);
}
