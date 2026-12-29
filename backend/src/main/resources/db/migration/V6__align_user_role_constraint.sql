-- Keep the database role set aligned with the lowercase values used by DomainConstants.
ALTER TABLE users
    DROP CONSTRAINT chk_users_role;

ALTER TABLE users
    ADD CONSTRAINT chk_users_role
        CHECK (role IN ('citizen', 'admin', 'student', 'industry'));
