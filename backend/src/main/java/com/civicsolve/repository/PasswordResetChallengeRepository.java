package com.civicsolve.repository;

import com.civicsolve.model.PasswordResetChallengeEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface PasswordResetChallengeRepository extends JpaRepository<PasswordResetChallengeEntity, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select challenge from PasswordResetChallengeEntity challenge where challenge.emailHash = :emailHash")
    Optional<PasswordResetChallengeEntity> findByEmailHashForUpdate(@Param("emailHash") String emailHash);

    long deleteAllByExpiresAtBefore(Instant expiresAt);
}
