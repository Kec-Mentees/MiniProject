ALTER TABLE users
    ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE signup_otp_challenges (
    email                       VARCHAR(255) PRIMARY KEY,
    name                        VARCHAR(50) NOT NULL,
    password_hash               VARCHAR(255) NOT NULL,
    phone                       VARCHAR(10) NOT NULL,
    role                        VARCHAR(20) NOT NULL,
    department                  VARCHAR(50),
    company_name                VARCHAR(120),
    college_name                VARCHAR(120),
    college_verification_status VARCHAR(20) NOT NULL,
    college_request_name        VARCHAR(120),
    college_request_email       VARCHAR(254),
    otp_hash                    VARCHAR(64) NOT NULL,
    expires_at                  TIMESTAMPTZ NOT NULL,
    last_sent_at                TIMESTAMPTZ NOT NULL,
    failed_attempts             INTEGER NOT NULL DEFAULT 0,
    resend_count                INTEGER NOT NULL DEFAULT 0,
    locked_until                TIMESTAMPTZ,
    CONSTRAINT chk_signup_otp_role
        CHECK (role IN ('citizen', 'student', 'industry')),
    CONSTRAINT chk_signup_otp_attempts
        CHECK (failed_attempts >= 0 AND resend_count >= 0),
    CONSTRAINT chk_signup_otp_student_college
        CHECK (
            (role = 'student' AND college_verification_status IN ('pending', 'verified'))
            OR (role <> 'student' AND college_verification_status = 'not_required')
        ),
    CONSTRAINT chk_signup_otp_pending_college
        CHECK (
            college_verification_status <> 'pending'
            OR (
                college_name IS NULL
                AND college_request_name IS NOT NULL
                AND college_request_email IS NOT NULL
            )
        ),
    CONSTRAINT chk_signup_otp_verified_college
        CHECK (
            college_verification_status <> 'verified'
            OR (
                college_name IS NOT NULL
                AND college_request_name IS NULL
                AND college_request_email IS NULL
            )
        )
);

CREATE INDEX idx_signup_otp_challenges_expires_at ON signup_otp_challenges (expires_at);

CREATE TABLE signup_otp_industry_fields (
    signup_email VARCHAR(255) NOT NULL,
    category     VARCHAR(60) NOT NULL,
    PRIMARY KEY (signup_email, category),
    CONSTRAINT fk_signup_otp_industry_fields_challenge
        FOREIGN KEY (signup_email) REFERENCES signup_otp_challenges (email) ON DELETE CASCADE
);
