ALTER TABLE users
    ADD COLUMN profile_photo_url VARCHAR(2048),
    ADD COLUMN profile_photo_public_id VARCHAR(255),
    ADD COLUMN profile_photo_original_name VARCHAR(255),
    ADD COLUMN profile_photo_mime_type VARCHAR(100),
    ADD COLUMN profile_photo_size_bytes BIGINT,
    ADD CONSTRAINT chk_users_profile_photo_size
        CHECK (profile_photo_size_bytes IS NULL OR profile_photo_size_bytes BETWEEN 0 AND 5242880);
