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
│   ├── Dockerfile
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
│           ├── college-directory.tsv
│           └── db/migration/
│               ├── V1__initial_schema.sql
│               ├── V2__student_college_verification.sql
│               ├── V3__signup_email_otp.sql
│               ├── V4__user_profile_details.sql
│               ├── V5__password_reset_challenges.sql
│               └── V6__align_user_role_constraint.sql
├── src/                         # React + Vite frontend
│   ├── utils/api.js             # Environment-configured REST API client
│   ├── utils/cloudinary.js      # Cloudinary upload helper (unsigned or backend proxy)
│   └── ...
├── Dockerfile                   # React/Vite build served by Nginx
├── nginx/default.conf           # SPA fallback and backend API proxy
├── docker-compose.yml           # Local frontend, backend, and PostgreSQL stack
└── .env.example                 # Environment variable placeholders
```

## Run the full stack with Docker Compose

### Prerequisites

- Docker Engine with the Docker Compose plugin, or Docker Desktop with Compose
- Ports **80** and **5433** available on your machine

### Configure and start

From the project root, copy the example environment file and replace the placeholders:

```bash
cp .env.example .env
```

Set a strong `POSTGRES_PASSWORD`, keep `SPRING_DATASOURCE_PASSWORD` aligned for non-Docker backend development, and generate `APP_JWT_SECRET` with `openssl rand -base64 48`. Generate a separate `APP_SIGNUP_OTP_HASH_SECRET` with `openssl rand -hex 32`; the backend uses it to hash signup and password-reset codes. Configure the `MAIL_*` settings with your SMTP provider to enable signup verification and password reset emails. Cloudinary settings are optional, and demo seeding remains disabled unless you explicitly set `APP_SEED_ENABLED=true`.

Build and start all services:

```bash
docker compose up --build -d
```

The backend waits for PostgreSQL to become healthy, and Nginx waits for the backend health check. Flyway applies the database migrations automatically.

- **CivicSolve:** `http://localhost`
- **API through Nginx:** `http://localhost/api/v1`
- **PostgreSQL:** `localhost:5433` (available for local database tools; the container still listens on 5432 internally)

The browser uses the relative `/api/v1` URL and never connects to Docker's internal backend hostname. Backend SMTP, JWT, OTP, database, and Cloudinary configuration is passed through environment variables; no secrets are copied into either image.

View logs or stop the stack:

```bash
docker compose logs -f
docker compose logs -f frontend backend db
docker compose down
```

`docker compose down` preserves the database volume. To **permanently delete the local database and all its data**, run:

```bash
docker compose down --volumes
```

Start again with `docker compose up --build -d`. To use another web port, change the frontend port mapping in `docker-compose.yml` and set `APP_CORS_ALLOWED_ORIGINS` to the matching local origins.

## Manual Local Development (without Docker)

### 1. Copy environment variables

```bash
cp .env.example .env
```

Fill in strong values for `POSTGRES_PASSWORD`, `SPRING_DATASOURCE_PASSWORD`, and `APP_JWT_SECRET` (at least 32 characters; e.g., `openssl rand -base64 48`). Never commit `.env` or put backend secrets in `VITE_*` variables.

### 2. Start PostgreSQL

Start only the database service with Docker Compose. It is published on host port `5433` by default so it does not conflict with a locally installed PostgreSQL server on `5432`:

```bash
docker compose up -d db
```

If running the backend on your host against this Compose database, set `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5433/civicsolve`. Otherwise, point `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD` to your existing PostgreSQL database.

### 3. Run the Spring Boot backend

Requirements: JDK 21+ (compiled with `--release 21`) and Maven 3.9+.

Export the backend environment variables from `.env` (for example in bash: `set -a; source .env; set +a`), then run:

```bash
cd backend
mvn spring-boot:run
```

Flyway automatically runs the database migrations on startup and Hibernate validates the schema (`ddl-auto: validate`).

### Signup email OTP delivery

Signup creates no account until the user verifies an emailed one-time code. Configure the backend with SMTP credentials from your mail provider:

```env
MAIL_HOST=smtp.your-provider.example
MAIL_PORT=587
MAIL_USERNAME=your_smtp_username
MAIL_PASSWORD=your_smtp_password
MAIL_FROM=no-reply@your-domain.example
MAIL_SMTP_AUTH=true
MAIL_SMTP_STARTTLS_ENABLE=true
```

Keep all mail settings in backend environment variables; never expose them through `VITE_*`. Generate a separate secret for keyed OTP hashing with `openssl rand -hex 32` and set `APP_SIGNUP_OTP_HASH_SECRET`. OTPs expire after 600 seconds, resend is throttled for 60 seconds with up to four resends per challenge, and five incorrect attempts trigger a 900-second lockout by default. These limits can be adjusted with `APP_SIGNUP_OTP_EXPIRATION_SECONDS`, `APP_SIGNUP_OTP_RESEND_INTERVAL_SECONDS`, `APP_SIGNUP_OTP_MAX_ATTEMPTS`, and `APP_SIGNUP_OTP_LOCKOUT_SECONDS`. The database stores only the keyed OTP hash, not the code. SMTP settings and the OTP hash secret are required for signup verification; other backend routes can still start without configured mail. Existing accounts remain verified by the migration, while every new account is created only after code verification.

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

- **Auth**: `GET /auth/colleges`, `POST /auth/signup` (send signup OTP), `POST /auth/signup/resend`, `POST /auth/signup/verify`, `POST /auth/login`, `GET /auth/me`
- **Problems**: `GET /problems`, `GET /problems/mine`, `GET /problems/{id}`, `POST /problems`, `POST /problems/{id}/interest`
- **Student**: `GET /student/works`, `GET /student/projects`, `POST /projects`
- **Industry**: `GET /industry/suggestions/mine`, `POST /suggestions`, `GET /industries/{industryId}/reviews`, `PUT /industries/{industryId}/reviews`
- **Collaborations & Chats**: `POST /collaborations`, `DELETE /collaborations`, `GET /chats`, `GET /chats/{chatId}`, `POST /chats/{chatId}/messages`
- **Reports**: `GET /reports/mine`, `POST /reports`
- **Uploads**: `GET /uploads/config`, `POST /uploads/photo`, `POST /uploads/project-file`
- **Admin** (`ROLE_ADMIN`): `GET /admin/dashboard`, `GET /admin/problems`, `POST /admin/problems/{id}/verify`, `GET /admin/users`, `PATCH /admin/users/{id}/college-review`, `DELETE /admin/users/{id}`, `GET /admin/works`, `GET /admin/suggestions`, `GET /admin/collaborations`, `GET /admin/chats`, `GET /admin/projects`, `GET /admin/reports`, `PATCH /admin/reports/{id}`, `GET /admin/reviews`, `DELETE /admin/reviews/{id}`

### Student college verification

Student signup requires a college selection from `college-directory.tsv`. The public `GET /api/v1/auth/colleges` endpoint supplies the names and accepted domains to the signup form; the backend independently validates the selected college/domain pair. Kongu Engineering College uses the PDF-listed `@kongu.edu` domain. Students choosing “Can’t find your college?” submit the college name and college email for admin review. Their account is created with `pending` college verification and remains usable with the same student access while waiting. The submitted email is returned only through the admin-only users endpoint, never in the student profile or other public API responses, and is cleared after the admin approves or rejects the request.

Admins can review these submissions in **Admin → All History → Users** (filter to Students). Check the submitted college name and email outside the app as needed, then choose **Approve** or **Reject**. Approval marks the college as verified; rejection leaves the student account active but marks the request rejected. Text entered at signup alone does not grant verified status or additional access.

The PDF row for Emmanuel Matric Higher Secondary School ends with a dangling “and”; only its clearly printed `emmanueltenkasi.in` domain is included. Any additional domain for that college is omitted until confirmed.

## Notes on Legacy Demo Files

The previous browser-only demo helpers (`src/utils/storage.js`, `src/data/mockData.js`, `src/data/sampleUsers.js`) are no longer imported by the app and remain only for historical reference until you choose to remove them.

Inspect the local Compose database with `docker compose exec db psql -U civicsolve -d civicsolve` (adjust the user and database if you changed the example values).

## Deploy CivicSolve to Render

This project can run on Render as three services: a **Static Site** for the Vite frontend, a **Web Service** for the Spring Boot API, and **Render Postgres** for persistent data. Choose a region shared by the API and database so they can use Render's private network.

### Cost and free-plan limits

- Render Static Sites are free to deploy (they use the workspace's bandwidth and build-minute allowances).
- Render offers a free API Web Service for experiments. It sleeps after 15 minutes without traffic and can take about a minute to wake. Free web services also cannot send outbound SMTP traffic on common ports 25, 465, or 587.
- Render's free Postgres has a 1 GB limit and expires 30 days after creation. It has no backups; after its grace period, its data is deleted. Do not use it for important production data.
- For a production CivicSolve deployment, use a paid Postgres plan with backups and a paid API plan if you need SMTP signup verification on port 587. Check Render's current pricing before selecting plans because prices and allowances can change.
- TLS/HTTPS is included for Render-hosted URLs. A custom domain may have workspace limits or additional charges.

See Render's [free plan limits](https://render.com/docs/free), [Static Sites](https://render.com/docs/static-sites), and [Web Services](https://render.com/docs/web-services) documentation.

### Before opening Render

1. Put this project in a GitHub repository. If it is only on your computer, install Git, create a GitHub account, create an empty repository, then run these commands from the project folder (replace the URL with your repository URL):

   ```bash
   git init
   git add .
   git commit -m "Prepare CivicSolve for deployment"
   git branch -M main
   git remote add origin https://github.com/YOUR_GITHUB_NAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```

   Do not add `.env`; it is ignored by Git. Check `git status` before pushing. If a real password or key was ever committed, remove it from the service and rotate it; deleting it in a later commit does not make it secret again.

2. In Render, choose **New → PostgreSQL**, create a database, and choose a region. Copy its **Internal Database URL** or note its internal host, port, database name, username, and password. Keep these values for the API service. The internal URL is for services running inside Render; do not use the external URL for this API.

3. Create the API: choose **New → Web Service**, connect GitHub, approve Render's access to the repository, and select the repository and deploy branch (usually `main`). Under **Runtime**, choose **Docker**. Set **Dockerfile Path** to `backend/Dockerfile` and **Docker Context Directory** to `backend`. Select the same region as Postgres. The backend Dockerfile builds with Maven and Java 21; no separate build/start command is needed in Docker mode. Its container starts with `java -jar /app/civicsolve-backend.jar`.

4. In the API's **Environment** page, add the backend variables from the table below. Render provides `PORT`; this project now reads that variable and falls back to `SERVER_PORT` for local use. Set health check path to `/api/v1/auth/colleges` if Render offers the health-check setting.

5. Create the frontend: choose **New → Static Site**, connect the same repository and branch. Set **Root Directory** to blank (repository root), **Build Command** to `npm ci && npm run build`, and **Publish Directory** to `dist`. In its **Environment** page, set `VITE_API_BASE_URL` to your public API URL plus `/api/v1`, for example `https://civicsolve-api.onrender.com/api/v1`. Replace the example hostname with the URL Render assigns to your API.

   CivicSolve uses React Router. In the Static Site's **Redirects/Rewrites** settings, add a **Rewrite** rule with source `/*` and destination `/index.html`. This lets direct visits and refreshes of app routes load the frontend.

6. Add the frontend's full HTTPS origin to the API's `APP_CORS_ALLOWED_ORIGINS`, for example `https://civicsolve-web.onrender.com`. The value is only the origin: do not add `/api/v1` or a trailing slash. If using a custom frontend domain, list both origins separated by a comma. Save the API environment changes and redeploy it.

7. Wait for the database, API, and frontend deploys to finish. Their first builds can take several minutes. Render redeploys linked services when you push commits to the connected branch.

### Environment variables

Set variables on the **API Web Service** unless the table says **Static Site**. The examples are placeholders, not credentials. For secret values, use Render's environment editor and its **Generate** action where available. Do not put backend secrets in Git, README examples, or `VITE_` variables.

| Variable | Service | Required? | Value / example |
| --- | --- | --- | --- |
| `SPRING_DATASOURCE_URL` | API | Yes | JDBC URL using Postgres **internal** host: `jdbc:postgresql://dpg-EXAMPLE:5432/civicsolve` (replace host and database with the details shown for your Render database) |
| `SPRING_DATASOURCE_USERNAME` | API | Yes | The database username shown by Render, e.g. `civicsolve_user` |
| `SPRING_DATASOURCE_PASSWORD` | API | Yes, secret | The database password shown by Render; never paste it into source files |
| `APP_JWT_SECRET` | API | Yes, secret | A new random value of at least 32 bytes, e.g. generate using `openssl rand -base64 48` on your computer; do not use that sample command output as a shared value |
| `APP_JWT_EXPIRATION_SECONDS` | API | Optional | `86400` (24 hours; this is already the default) |
| `APP_CORS_ALLOWED_ORIGINS` | API | Yes for browser calls | `https://civicsolve-web.onrender.com` (use the actual Static Site origin; comma-separate multiple origins) |
| `APP_SIGNUP_OTP_HASH_SECRET` | API | Required for signup | Separate random secret, e.g. generate with `openssl rand -hex 32`; keep this secret backend-only |
| `MAIL_HOST` | API | Required for email signup | SMTP host from your email provider, e.g. `smtp.example.com` |
| `MAIL_PORT` | API | Required for email signup | Provider SMTP port, commonly `587` |
| `MAIL_USERNAME` | API | Required for email signup | Provider-issued SMTP username, e.g. `smtp-user-placeholder` |
| `MAIL_PASSWORD` | API | Required for email signup, secret | Provider-issued SMTP password or app password |
| `MAIL_FROM` | API | Required for email signup | Sender address approved by the provider, e.g. `no-reply@example.com` |
| `MAIL_SMTP_AUTH` | API | Optional | `true` (default) |
| `MAIL_SMTP_STARTTLS_ENABLE` | API | Optional | `true` (default for port 587) |
| `MAIL_CONNECTION_TIMEOUT_MS` | API | Optional | `5000` (default) |
| `MAIL_TIMEOUT_MS` | API | Optional | `5000` (default) |
| `MAIL_WRITE_TIMEOUT_MS` | API | Optional | `5000` (default) |
| `CLOUDINARY_CLOUD_NAME` | API | Optional | Your Cloudinary cloud name; used with signed backend uploads |
| `CLOUDINARY_API_KEY` | API | Optional, secret | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | API | Optional, secret | Cloudinary API secret |
| `VITE_API_BASE_URL` | Static Site | Yes | `https://civicsolve-api.onrender.com/api/v1` (Vite embeds this public URL during build) |
| `VITE_CLOUDINARY_CLOUD_NAME` | Static Site | Optional | Cloud name only if you use unsigned browser uploads |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Static Site | Optional | An unsigned preset configured in Cloudinary; this is public, so limit what it allows |

The API's `SERVER_PORT` is optional and is not needed on Render because the service supplies `PORT`. `APP_SIGNUP_OTP_EXPIRATION_SECONDS`, `APP_SIGNUP_OTP_RESEND_INTERVAL_SECONDS`, `APP_SIGNUP_OTP_MAX_ATTEMPTS`, and `APP_SIGNUP_OTP_LOCKOUT_SECONDS` are also optional; project defaults are 600, 60, 5, and 900 seconds. Do not set `APP_SEED_ENABLED=true` on a real deployment: the demo seeder inserts several sample accounts and civic records.

For uploads, the simplest production setup is backend-signed Cloudinary: fill the three `CLOUDINARY_*` settings on the API only. If you choose unsigned frontend uploads, configure a restricted unsigned preset and set the two `VITE_CLOUDINARY_*` values on the Static Site. Without Cloudinary, photos can fall back to data URLs in the database and student project-file uploads need a public HTTPS link; database storage should remain for metadata and URLs, not file binaries.

### Migrations and the first administrator

Flyway is included in the Spring Boot app and is enabled at startup. The backend applies files under `backend/src/main/resources/db/migration/` (currently V1 through V5) before Hibernate validates the schema. You do not need to run a separate migration command. In the API **Logs**, look for Flyway migration messages and then a successful application startup. If startup fails during migration, fix the first SQL/database error shown in those logs; do not manually mark migrations as complete.

For an empty production database, use the new one-time admin bootstrap variables on the API service:

1. Set `APP_BOOTSTRAP_ADMIN_ENABLED=true`, plus `APP_BOOTSTRAP_ADMIN_NAME`, `APP_BOOTSTRAP_ADMIN_EMAIL`, `APP_BOOTSTRAP_ADMIN_PHONE` (10 digits), and a unique `APP_BOOTSTRAP_ADMIN_PASSWORD` of at least 12 characters. Enter the password directly in Render's secret environment field.
2. Deploy the API. After migrations, the bootstrap creates exactly one administrator only if the database has no users. The password is BCrypt-hashed; it is not written to a migration or log.
3. Sign in with this address and password, then turn `APP_BOOTSTRAP_ADMIN_ENABLED` back to `false` and redeploy. This setting does not create another admin once any user exists, even if left enabled, but disabling it removes the bootstrap credentials from runtime configuration.
4. Keep `APP_SEED_ENABLED=false`. That separate development seeder creates demo data and must not be used to create a production admin.

If the database already has users but no administrator, this bootstrap intentionally skips. Do not delete production data to activate it; arrange a controlled database administration procedure instead.

### Verify and troubleshoot

- Open the Static Site URL. Try a page refresh on a nested route; the rewrite should return the app shell. Visit `https://YOUR-API.onrender.com/api/v1/auth/colleges` directly; it should return JSON without requiring a login.
- Create an account and verify that the signup OTP email arrives. Log in, then check a protected page. If signup is unavailable but other API endpoints work, check the SMTP host/port/credentials, sender authorization, and OTP hash secret.
- **Frontend build fails:** confirm the Static Site root is the repository root, Node dependencies are in `package-lock.json`, command is `npm ci && npm run build`, and publish directory is exactly `dist`. Read the first Vite/npm error in the deploy log.
- **API build/start fails:** confirm Docker runtime, Dockerfile path `backend/Dockerfile`, context `backend`, and that the deploy uses the pushed commit. Inspect the API deploy logs for Maven or Spring errors.
- **Database connection or Flyway failure:** verify the three `SPRING_DATASOURCE_*` values, use the internal database host and port, confirm the database is available and in the same region, and inspect the first PostgreSQL/Flyway error. A Render URL beginning with `postgres://` is not itself the JDBC URL; keep the `jdbc:postgresql://` prefix.
- **CORS error in the browser:** set `APP_CORS_ALLOWED_ORIGINS` to the exact frontend origin, with `https://`, no path and no trailing slash. If you use a custom domain, add it too. Save and redeploy the API.
- **Frontend says it cannot reach the API:** check that `VITE_API_BASE_URL` includes the API service's public HTTPS URL and `/api/v1`. Since Vite embeds this value at build time, changing it requires a new Static Site build/deploy. Open the API's public `/api/v1/auth/colleges` URL directly to separate an API outage from a frontend setting issue.
- **First API visit is slow:** the free API service may be waking from idle. A paid instance stays available; free Postgres still expires independently and is not suitable for durable production records.
