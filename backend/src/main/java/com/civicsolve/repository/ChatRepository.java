package com.civicsolve.repository;

import com.civicsolve.model.ChatEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChatRepository extends JpaRepository<ChatEntity, String> {
    Optional<ChatEntity> findByProblemIdAndStudentIdAndIndustryId(
            String problemId, String studentId, String industryId);
    List<ChatEntity> findByStudentIdOrderByCreatedAtDesc(String studentId);
    List<ChatEntity> findByIndustryIdOrderByCreatedAtDesc(String industryId);
    List<ChatEntity> findAllByOrderByCreatedAtDesc();
}
