CREATE TABLE password_reset_challenges (
    email_hash                  VARCHAR(64) PRIMARY KEY,
    user_id                     VARCHAR(64),
    otp_hash                    VARCHAR(64) NOT NULL,
    expires_at                  TIMESTAMPTZ NOT NULL,
    last_sent_at                TIMESTAMPTZ NOT NULL,
    failed_attempts             INTEGER NOT NULL DEFAULT 0,
    resend_count                INTEGER NOT NULL DEFAULT 0,
    locked_until                TIMESTAMPTZ,
    verified_at                 TIMESTAMPTZ,
    reset_token_hash            VARCHAR(64),
    reset_token_expires_at      TIMESTAMPTZ,
    CONSTRAINT fk_password_reset_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT chk_password_reset_attempts
        CHECK (failed_attempts >= 0 AND resend_count >= 0),
    CONSTRAINT chk_password_reset_verified_token
        CHECK (
            (verified_at IS NULL AND reset_token_hash IS NULL AND reset_token_expires_at IS NULL)
            OR (verified_at IS NOT NULL AND reset_token_hash IS NOT NULL AND reset_token_expires_at IS NOT NULL)
        )
);

CREATE INDEX idx_password_reset_challenges_expires_at ON password_reset_challenges (expires_at);
