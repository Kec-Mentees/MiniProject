package com.civicsolve.repository;

import com.civicsolve.model.StudentWorkEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentWorkRepository extends JpaRepository<StudentWorkEntity, String> {
    List<StudentWorkEntity> findByStudentIdOrderByStartedAtDesc(String studentId);
    List<StudentWorkEntity> findByProblemId(String problemId);
    Optional<StudentWorkEntity> findByProblemIdAndStudentId(String problemId, String studentId);
    boolean existsByProblemIdAndStudentId(String problemId, String studentId);
    long countByProblemIdAndStatus(String problemId, String status);
    long countByStatus(String status);
}
