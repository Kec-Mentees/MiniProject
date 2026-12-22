package com.civicsolve.repository;

import com.civicsolve.model.SuggestionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SuggestionRepository extends JpaRepository<SuggestionEntity, String> {
    List<SuggestionEntity> findByProblemIdOrderByCreatedAtDesc(String problemId);
    List<SuggestionEntity> findByIndustryIdOrderByCreatedAtDesc(String industryId);
    List<SuggestionEntity> findAllByOrderByCreatedAtDesc();

    @Query("SELECT COUNT(s) > 0 FROM SuggestionEntity s WHERE s.problemId = :problemId AND LOWER(TRIM(s.text)) = LOWER(TRIM(:text))")
    boolean existsDuplicateText(@Param("problemId") String problemId, @Param("text") String text);
}
