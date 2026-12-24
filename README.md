# CivicSolve

CivicSolve is a collaborative civic problem-solving platform. Citizens report area-level issues, administrators verify submissions, students work on approved problems and upload solutions, and industry partners offer suggestions, collaborate through chat, and receive ratings.

## Architecture

- **Frontend**: React 18, Vite, React Router, Tailwind CSS, React Hook Form, Leaflet
- **Backend**: Java 21 (LTS target), Spring Boot 4.2.1, Maven, Spring Security (BCrypt + HS256 JWT), Spring Data JPA, Flyway
- **Database**: PostgreSQL 17 (persists all application records plus upload URLs/metadata — never binary file blobs)
- **File Uploads**: Cloudinary (optional unsigned frontend upload OR optional signed backend upload proxy)

## Project Layout

```text
.
├── backend/                     # Spring Boot REST API (Maven)
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/civicsolve/
│       │   ├── config/          # AppProperties, DomainConstants
│       │   ├── controller/      # Versioned /api/v1 REST controllers
│       │   ├── dto/             # Java record request/response DTOs
│       │   ├── exception/       # GlobalExceptionHandler & ApiException
│       │   ├── model/           # JPA entities
│       │   ├── repository/      # Spring Data JPA repositories
│       │   ├── security/        # SecurityConfig, JWT encoder/decoder, CORS
│       │   ├── service/         # Business logic, CloudinaryService, DemoDataSeeder
│       │   └── util/            # TextValidation helpers
│       └── resources/
│           ├── application.yml
│           └── db/migration/
│               ├── V1__initial_schema.sql
│               └── V2__student_college_verification.sql
├── src/                         # React + Vite frontend
│   ├── utils/api.js             # Environment-configured REST API client
│   ├── utils/cloudinary.js      # Cloudinary upload helper (unsigned or backend proxy)
│   └── ...
├── docker-compose.yml           # Local PostgreSQL service
└── .env.example                 # Environment variable placeholders
```

## Quick Start (Local Development)

### 1. Copy environment variables

```bash
cp .env.example .env
```

Fill in strong values for `POSTGRES_PASSWORD`, `SPRING_DATASOURCE_PASSWORD`, and `APP_JWT_SECRET` (at least 32 characters; e.g., `openssl rand -base64 48`). Never commit `.env` or put backend secrets in `VITE_*` variables.

### 2. Start PostgreSQL

Using Docker Compose:

```bash
docker compose up -d
```

Or point `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD` to an existing PostgreSQL database.

### 3. Run the Spring Boot backend

Requirements: JDK 21+ (compiled with `--release 21`) and Maven 3.9+.

Export the backend environment variables from `.env` (for example in bash: `set -a; source .env; set +a`), then run:

```bash
cd backend
mvn spring-boot:run
```

Flyway automatically runs `V1__initial_schema.sql` on startup and Hibernate validates the schema (`ddl-auto: validate`).

#### Optional local demo data seeding

To seed sample accounts, problems, a project, a suggestion, a collaboration chat, and a review into an **empty** database during local development:

```env
APP_SEED_ENABLED=true
APP_SEED_ADMIN_EMAIL=admin@civicsolve.com
APP_SEED_ADMIN_PASSWORD=your_local_admin_password
APP_SEED_DEMO_PASSWORD=your_local_demo_password
```

Passwords are BCrypt-hashed before insertion. No plain-text passwords exist in SQL migrations or frontend code.

Sample seeded emails (when `APP_SEED_ENABLED=true`):
- **Admin**: value of `APP_SEED_ADMIN_EMAIL`
- **Citizens**: `citizen1@test.com` – `citizen4@test.com`
- **Students**: `civil@test.com`, `civil2@test.com`, `cse@test.com`, `mech@test.com`
- **Industry**: `industry1@test.com` – `industry3@test.com`

### 4. Run the React frontend

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Vite reads `VITE_API_BASE_URL` (default `http://localhost:8080/api/v1`). Build for production with:

```bash
npm run build
npm run preview
```

## Optional Cloudinary Setup

CivicSolve stores **upload URLs and metadata only** in PostgreSQL (never binary file contents). You can configure Cloudinary in either of two ways:

1. **Backend signed uploads (recommended for production)**: Set these backend-only env vars (never prefix with `VITE_`):
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
2. **Frontend unsigned uploads**: Set an unsigned upload preset:
   ```env
   VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
   VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
   ```

If neither is configured:
- Citizen problem photos fall back to a compressed `data:image/jpeg` preview string stored as `photo_url`.
- Student project uploads require either Cloudinary configuration or an external `https://` project link (e.g., GitHub, Drive).

## API Overview (`/api/v1`)

- **Auth**: `POST /auth/signup`, `POST /auth/login`, `GET /auth/me`
- **Problems**: `GET /problems`, `GET /problems/mine`, `GET /problems/{id}`, `POST /problems`, `POST /problems/{id}/interest`
- **Student**: `GET /student/works`, `GET /student/projects`, `POST /projects`
- **Industry**: `GET /industry/suggestions/mine`, `POST /suggestions`, `GET /industries/{industryId}/reviews`, `PUT /industries/{industryId}/reviews`
- **Collaborations & Chats**: `POST /collaborations`, `DELETE /collaborations`, `GET /chats`, `GET /chats/{chatId}`, `POST /chats/{chatId}/messages`
- **Reports**: `GET /reports/mine`, `POST /reports`
- **Uploads**: `GET /uploads/config`, `POST /uploads/photo`, `POST /uploads/project-file`
- **Admin** (`ROLE_ADMIN`): `GET /admin/dashboard`, `GET /admin/problems`, `POST /admin/problems/{id}/verify`, `GET /admin/users`, `PATCH /admin/users/{id}/college-review`, `DELETE /admin/users/{id}`, `GET /admin/works`, `GET /admin/suggestions`, `GET /admin/collaborations`, `GET /admin/chats`, `GET /admin/projects`, `GET /admin/reports`, `PATCH /admin/reports/{id}`, `GET /admin/reviews`, `DELETE /admin/reviews/{id}`

### Student college verification

Student signup requires a college selection. Kongu Engineering College students must use an account email ending in `@kongu.edu`; the backend enforces this regardless of the submitted form fields. Students choosing “Can’t find your college?” submit the college name and college email for admin review. Their account is created with `pending` college verification and remains usable with the same student access while waiting. The submitted email is returned only through the admin-only users endpoint, never in the student profile or other public API responses, and is cleared after the admin approves or rejects the request.

Admins can review these submissions in **Admin → All History → Users** (filter to Students). Check the submitted college name and email outside the app as needed, then choose **Approve** or **Reject**. Approval marks the college as verified; rejection leaves the student account active but marks the request rejected. Text entered at signup alone does not grant verified status or additional access.

## Notes on Legacy Demo Files

The previous browser-only demo helpers (`src/utils/storage.js`, `src/data/mockData.js`, `src/data/sampleUsers.js`) are no longer imported by the app and remain only for historical reference until you choose to remove them.

TO run
----------

- Verification: Per project rules in AGENTS.md, no tests or automated verification builds were added or run.
When you're ready to verify, copy .env.example to .env, run docker compose up -d, cd backend && mvn spring-boot:run,
and npm run dev.

If error
----------
```bash
set -a                                                                                                                             ┃
source .env                                                                                                                        ┃
set +a                                                                                                                             ┃
cd backend                                                                                                                         ┃
mvn spring-boot:run                                                                                                                ┃
```
