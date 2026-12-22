package com.civicsolve.repository;

import com.civicsolve.model.ProblemEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProblemRepository extends JpaRepository<ProblemEntity, String> {
    List<ProblemEntity> findByStatusOrderByCreatedAtDesc(String status);
    List<ProblemEntity> findByCitizenIdOrderByCreatedAtDesc(String citizenId);
    List<ProblemEntity> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
}
