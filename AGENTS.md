# CivicSolve Project Instructions

## Project context

- CivicSolve is a civic problem-solving platform with a React 18 + Vite frontend and a Java Spring Boot REST API backend.
- Workflows include citizen issue reporting, admin review and moderation, student project work, industry suggestions, collaborations, 1-to-1 chats, industry reviews, and moderation reports.
- **Backend** (`backend/`): Java 21 (LTS bytecode target), Spring Boot 4.2.1, Maven, Spring Security (BCrypt + native HS256 JWT via OAuth2 Resource Server), Spring Data JPA, Flyway, and PostgreSQL.
  - Note: Spring Boot 4 uses modular starters (e.g., `spring-boot-starter-webmvc`, `spring-boot-starter-flyway`, `flyway-database-postgresql`).
  - Avoid Lombok so builds remain compatible across JDK 21–27; use Java records for DTOs and explicit accessors on JPA entities.
- **Database**: Schema is managed by Flyway migrations in `backend/src/main/resources/db/migration/` (`ddl-auto: validate`). Optional local demo seeding lives in `DemoDataSeeder` and is gated by `APP_SEED_ENABLED=true` with env-supplied passwords.
- **Frontend** (`src/`): Calls the versioned `/api/v1` REST API via `src/utils/api.js` using `VITE_API_BASE_URL` and stores the bearer token in `sessionStorage` to support multi-tab login.
- **Legacy demo files**: `src/utils/storage.js`, `src/data/mockData.js`, and `src/data/sampleUsers.js` are no longer imported by the app; keep `src/data/constants.js` (still actively used).
- **Uploads**: Cloudinary is optional — either direct unsigned frontend uploads (`VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`) or backend signed uploads (`/api/v1/uploads/*` with backend-only `CLOUDINARY_*` credentials). Persist upload URLs and metadata in PostgreSQL; never store binary file contents in database columns.

## Implementation guidance

- Before making changes, inspect the existing code and follow its conventions. Keep frontend and backend responsibilities clear.
- Use Maven for backend work (`backend/pom.xml`) and keep Java compilation targeting Java 21 LTS (`<maven.compiler.release>21</maven.compiler.release>`).
- Use PostgreSQL and Flyway migrations for all schema changes. Keep credentials and environment-specific settings out of source control; keep `.env.example` in sync with placeholders only.
- Enforce constraints and relationships in PostgreSQL migrations as well as API validation. Always use BCrypt password hashing and server-side role-based authorization (plus active-user checks for soft-removed accounts).
- Expose versioned `/api/v1` REST endpoints, validate inputs at the API boundary, return consistent error responses via `GlobalExceptionHandler`, and avoid leaking secrets or sensitive user fields (e.g., citizen email/phone outside admin endpoints).
- Student college verification is enforced in the backend using `backend/src/main/resources/college-directory.tsv`, also served to the signup form through the public colleges API. Require the selected college's listed email domain (Kongu Engineering College uses `@kongu.edu`). Unlisted-college submissions remain pending until an admin reviews them. Keep submitted college name/email out of user profile and public DTOs; expose them only through admin-authorized flows, do not log them, and clear review details when a decision is recorded. Pending or self-submitted details must not grant extra access.
- Do not put backend secrets in `VITE_` variables.
- Preserve existing user-facing workflows where practical, and call out any security or behavior trade-offs when changing auth or storage.
- Do not add or run tests unless the user asks to test or verify the implementation.
- Update `README.md` when setup steps, architecture, or required environment variables change.
