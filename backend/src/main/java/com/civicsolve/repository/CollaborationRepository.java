package com.civicsolve.repository;

import com.civicsolve.model.CollaborationEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CollaborationRepository extends JpaRepository<CollaborationEntity, String> {
    Optional<CollaborationEntity> findByProblemIdAndStudentIdAndIndustryId(
            String problemId, String studentId, String industryId);
    List<CollaborationEntity> findByProblemIdAndStudentId(String problemId, String studentId);
    List<CollaborationEntity> findAllByOrderByUpdatedAtDesc();
    boolean existsByStudentIdAndIndustryIdAndChoice(String studentId, String industryId, String choice);
}
