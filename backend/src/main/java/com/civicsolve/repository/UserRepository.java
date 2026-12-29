package com.civicsolve.repository;

import com.civicsolve.model.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<UserEntity, String> {
    Optional<UserEntity> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByPhone(String phone);
    boolean existsByPhoneAndIdNot(String phone, String id);
    List<UserEntity> findByRoleAndRemovedFalse(String role);
    List<UserEntity> findByRemovedFalseAndRoleNot(String role);
    long countByRoleAndRemovedFalse(String role);
}
