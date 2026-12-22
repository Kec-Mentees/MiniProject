package com.civicsolve.repository;

import com.civicsolve.model.ProjectEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectRepository extends JpaRepository<ProjectEntity, String> {
    List<ProjectEntity> findByStudentIdOrderByCreatedAtDesc(String studentId);
    List<ProjectEntity> findAllByOrderByCreatedAtDesc();
    boolean existsByProblemIdAndStudentId(String problemId, String studentId);
}
