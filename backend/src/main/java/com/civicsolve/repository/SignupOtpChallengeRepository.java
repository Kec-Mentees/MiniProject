package com.civicsolve.repository;

import com.civicsolve.model.SignupOtpChallengeEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface SignupOtpChallengeRepository extends JpaRepository<SignupOtpChallengeEntity, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select challenge from SignupOtpChallengeEntity challenge where challenge.email = :email")
    Optional<SignupOtpChallengeEntity> findByEmailForUpdate(@Param("email") String email);

    long deleteAllByExpiresAtBefore(Instant expiresAt);
}
