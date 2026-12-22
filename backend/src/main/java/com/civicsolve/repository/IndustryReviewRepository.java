package com.civicsolve.repository;

import com.civicsolve.model.IndustryReviewEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface IndustryReviewRepository extends JpaRepository<IndustryReviewEntity, String> {
    List<IndustryReviewEntity> findByIndustryIdOrderByUpdatedAtDesc(String industryId);
    List<IndustryReviewEntity> findAllByOrderByUpdatedAtDesc();
    Optional<IndustryReviewEntity> findByIndustryIdAndStudentId(String industryId, String studentId);
}
