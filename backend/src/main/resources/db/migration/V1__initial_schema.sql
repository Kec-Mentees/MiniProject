-- CivicSolve Initial PostgreSQL Schema
-- Stores upload URLs and metadata only (never binary file contents).

CREATE TABLE users (
    id              VARCHAR(64) PRIMARY KEY,
    name            VARCHAR(50) NOT NULL,
    email           VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    phone           VARCHAR(10) NOT NULL,
    role            VARCHAR(20) NOT NULL,
    department      VARCHAR(50),
    company_name    VARCHAR(120),
    removed         BOOLEAN NOT NULL DEFAULT FALSE,
    removed_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT uq_users_phone UNIQUE (phone),
    CONSTRAINT chk_users_role CHECK (role IN ('citizen', 'admin', 'student', 'industry')),
    CONSTRAINT chk_users_student_dept CHECK (role <> 'student' OR department IS NOT NULL),
    CONSTRAINT chk_users_industry_company CHECK (role <> 'industry' OR company_name IS NOT NULL)
);

CREATE TABLE industry_fields (
    user_id         VARCHAR(64) NOT NULL,
    category        VARCHAR(60) NOT NULL,
    PRIMARY KEY (user_id, category),
    CONSTRAINT fk_industry_fields_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE problems (
    id                    VARCHAR(64) PRIMARY KEY,
    title                 VARCHAR(100) NOT NULL,
    category              VARCHAR(60) NOT NULL,
    description           TEXT NOT NULL,
    photo_url             TEXT NOT NULL,
    photo_public_id       VARCHAR(255),
    photo_original_name   VARCHAR(255),
    photo_mime_type       VARCHAR(100),
    photo_size_bytes      BIGINT,
    location_lat          DOUBLE PRECISION NOT NULL,
    location_lng          DOUBLE PRECISION NOT NULL,
    area_name             VARCHAR(150) NOT NULL,
    people_affected       INTEGER NOT NULL,
    status                VARCHAR(20) NOT NULL DEFAULT 'Pending',
    reject_reason         VARCHAR(120),
    citizen_id            VARCHAR(64) NOT NULL,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    verified_at           TIMESTAMPTZ,
    verified_by           VARCHAR(64),
    CONSTRAINT fk_problems_citizen FOREIGN KEY (citizen_id) REFERENCES users (id),
    CONSTRAINT fk_problems_verified_by FOREIGN KEY (verified_by) REFERENCES users (id),
    CONSTRAINT chk_problems_lat CHECK (location_lat BETWEEN 6.5 AND 37.6),
    CONSTRAINT chk_problems_lng CHECK (location_lng BETWEEN 68.1 AND 97.4),
    CONSTRAINT chk_problems_people CHECK (people_affected >= 10),
    CONSTRAINT chk_problems_status CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    CONSTRAINT chk_problems_reject_reason CHECK (status <> 'Rejected' OR reject_reason IS NOT NULL)
);

CREATE INDEX idx_problems_status ON problems (status);
CREATE INDEX idx_problems_category ON problems (category);
CREATE INDEX idx_problems_citizen ON problems (citizen_id);

CREATE TABLE student_works (
    id              VARCHAR(64) PRIMARY KEY,
    problem_id      VARCHAR(64) NOT NULL,
    student_id      VARCHAR(64) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'In Progress',
    started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at    TIMESTAMPTZ,
    CONSTRAINT uq_student_works_pair UNIQUE (problem_id, student_id),
    CONSTRAINT fk_student_works_problem FOREIGN KEY (problem_id) REFERENCES problems (id) ON DELETE CASCADE,
    CONSTRAINT fk_student_works_student FOREIGN KEY (student_id) REFERENCES users (id),
    CONSTRAINT chk_student_works_status CHECK (status IN ('In Progress', 'Completed'))
);

CREATE INDEX idx_student_works_problem ON student_works (problem_id);
CREATE INDEX idx_student_works_student ON student_works (student_id);

CREATE TABLE projects (
    id                   VARCHAR(64) PRIMARY KEY,
    problem_id           VARCHAR(64) NOT NULL,
    student_id           VARCHAR(64) NOT NULL,
    title                VARCHAR(100) NOT NULL,
    description          TEXT NOT NULL,
    file_url             TEXT,
    file_public_id       VARCHAR(255),
    file_original_name   VARCHAR(255),
    file_mime_type       VARCHAR(120),
    file_size_bytes      BIGINT,
    external_link        VARCHAR(500),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_projects_pair UNIQUE (problem_id, student_id),
    CONSTRAINT fk_projects_problem FOREIGN KEY (problem_id) REFERENCES problems (id) ON DELETE CASCADE,
    CONSTRAINT fk_projects_student FOREIGN KEY (student_id) REFERENCES users (id),
    CONSTRAINT chk_projects_deliverable CHECK (file_url IS NOT NULL OR external_link IS NOT NULL)
);

CREATE INDEX idx_projects_student ON projects (student_id);

CREATE TABLE suggestions (
    id              VARCHAR(64) PRIMARY KEY,
    problem_id      VARCHAR(64) NOT NULL,
    industry_id     VARCHAR(64) NOT NULL,
    text            TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_suggestions_problem FOREIGN KEY (problem_id) REFERENCES problems (id) ON DELETE CASCADE,
    CONSTRAINT fk_suggestions_industry FOREIGN KEY (industry_id) REFERENCES users (id)
);

CREATE INDEX idx_suggestions_problem ON suggestions (problem_id);
CREATE INDEX idx_suggestions_industry ON suggestions (industry_id);
CREATE UNIQUE INDEX uq_suggestions_problem_text ON suggestions (problem_id, LOWER(BTRIM(text)));

CREATE TABLE collaborations (
    id              VARCHAR(64) PRIMARY KEY,
    problem_id      VARCHAR(64) NOT NULL,
    student_id      VARCHAR(64) NOT NULL,
    industry_id     VARCHAR(64) NOT NULL,
    choice          VARCHAR(20) NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_collaborations_triple UNIQUE (problem_id, student_id, industry_id),
    CONSTRAINT fk_collaborations_problem FOREIGN KEY (problem_id) REFERENCES problems (id) ON DELETE CASCADE,
    CONSTRAINT fk_collaborations_student FOREIGN KEY (student_id) REFERENCES users (id),
    CONSTRAINT fk_collaborations_industry FOREIGN KEY (industry_id) REFERENCES users (id),
    CONSTRAINT chk_collaborations_choice CHECK (choice IN ('Accepted', 'Rejected'))
);

CREATE INDEX idx_collaborations_problem ON collaborations (problem_id);
CREATE INDEX idx_collaborations_student ON collaborations (student_id);
CREATE INDEX idx_collaborations_industry ON collaborations (industry_id);

CREATE TABLE chats (
    id              VARCHAR(64) PRIMARY KEY,
    problem_id      VARCHAR(64) NOT NULL,
    student_id      VARCHAR(64) NOT NULL,
    industry_id     VARCHAR(64) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_chats_triple UNIQUE (problem_id, student_id, industry_id),
    CONSTRAINT fk_chats_problem FOREIGN KEY (problem_id) REFERENCES problems (id) ON DELETE CASCADE,
    CONSTRAINT fk_chats_student FOREIGN KEY (student_id) REFERENCES users (id),
    CONSTRAINT fk_chats_industry FOREIGN KEY (industry_id) REFERENCES users (id)
);

CREATE INDEX idx_chats_student ON chats (student_id);
CREATE INDEX idx_chats_industry ON chats (industry_id);

CREATE TABLE chat_messages (
    id              VARCHAR(64) PRIMARY KEY,
    chat_id         VARCHAR(64) NOT NULL,
    sender_id       VARCHAR(64) NOT NULL,
    text            VARCHAR(500) NOT NULL,
    sent_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_chat_messages_chat FOREIGN KEY (chat_id) REFERENCES chats (id) ON DELETE CASCADE,
    CONSTRAINT fk_chat_messages_sender FOREIGN KEY (sender_id) REFERENCES users (id)
);

CREATE INDEX idx_chat_messages_chat_sent ON chat_messages (chat_id, sent_at);

CREATE TABLE industry_reports (
    id                 VARCHAR(64) PRIMARY KEY,
    student_id         VARCHAR(64) NOT NULL,
    industry_id        VARCHAR(64) NOT NULL,
    collaboration_id   VARCHAR(64),
    problem_id         VARCHAR(64) NOT NULL,
    reason             VARCHAR(120) NOT NULL,
    details            VARCHAR(500) NOT NULL,
    status             VARCHAR(20) NOT NULL DEFAULT 'pending',
    admin_note         VARCHAR(500),
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at        TIMESTAMPTZ,
    resolved_by        VARCHAR(64),
    CONSTRAINT fk_reports_student FOREIGN KEY (student_id) REFERENCES users (id),
    CONSTRAINT fk_reports_industry FOREIGN KEY (industry_id) REFERENCES users (id),
    CONSTRAINT fk_reports_collaboration FOREIGN KEY (collaboration_id) REFERENCES collaborations (id) ON DELETE SET NULL,
    CONSTRAINT fk_reports_problem FOREIGN KEY (problem_id) REFERENCES problems (id) ON DELETE CASCADE,
    CONSTRAINT fk_reports_resolved_by FOREIGN KEY (resolved_by) REFERENCES users (id),
    CONSTRAINT chk_reports_status CHECK (status IN ('pending', 'resolved', 'dismissed'))
);

CREATE UNIQUE INDEX uq_reports_pending_collab
    ON industry_reports (student_id, collaboration_id)
    WHERE status = 'pending' AND collaboration_id IS NOT NULL;

CREATE TABLE industry_reviews (
    id              VARCHAR(64) PRIMARY KEY,
    industry_id     VARCHAR(64) NOT NULL,
    student_id      VARCHAR(64) NOT NULL,
    rating          SMALLINT NOT NULL,
    review_text     VARCHAR(300),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_reviews_pair UNIQUE (industry_id, student_id),
    CONSTRAINT fk_reviews_industry FOREIGN KEY (industry_id) REFERENCES users (id),
    CONSTRAINT fk_reviews_student FOREIGN KEY (student_id) REFERENCES users (id),
    CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
);

CREATE INDEX idx_reviews_industry ON industry_reviews (industry_id);
