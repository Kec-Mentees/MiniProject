ALTER TABLE users
    ADD COLUMN college_name VARCHAR(120),
    ADD COLUMN college_verification_status VARCHAR(20) NOT NULL DEFAULT 'not_required',
    ADD COLUMN college_request_name VARCHAR(120),
    ADD COLUMN college_request_email VARCHAR(254);

ALTER TABLE users
    ADD CONSTRAINT chk_users_college_status
        CHECK (college_verification_status IN ('not_required', 'pending', 'verified', 'rejected')),
    ADD CONSTRAINT chk_users_college_role_fields
        CHECK (
            role = 'student'
            OR (
                college_name IS NULL
                AND college_verification_status = 'not_required'
                AND college_request_name IS NULL
                AND college_request_email IS NULL
            )
        ),
    ADD CONSTRAINT chk_users_student_college_state
        CHECK (
            role <> 'student'
            OR (
                college_verification_status = 'not_required'
                AND college_name IS NULL
                AND college_request_name IS NULL
                AND college_request_email IS NULL
            )
            OR (
                college_verification_status = 'verified'
                AND college_name IS NOT NULL
                AND college_request_name IS NULL
                AND college_request_email IS NULL
            )
            OR (
                college_verification_status = 'pending'
                AND college_name IS NULL
                AND college_request_name IS NOT NULL
                AND college_request_email IS NOT NULL
                AND lower(college_request_name) <> 'kongu engineering college'
            )
            OR (
                college_verification_status = 'rejected'
                AND college_name IS NULL
                AND college_request_name IS NULL
                AND college_request_email IS NULL
            )
        ),
    ADD CONSTRAINT chk_users_kongu_email
        CHECK (
            college_name IS DISTINCT FROM 'Kongu Engineering College'
            OR (
                college_verification_status = 'verified'
                AND lower(email) LIKE '%@kongu.edu'
            )
        );
