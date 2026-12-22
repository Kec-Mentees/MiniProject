package com.civicsolve.repository;

import com.civicsolve.model.ChatMessageEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessageEntity, String> {
    List<ChatMessageEntity> findByChatIdOrderBySentAtAsc(String chatId);
}
