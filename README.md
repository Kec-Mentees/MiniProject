# CivicSolve [Demo]

CivicSolve is a demo civic problem-solving platform. Citizens can report local issues, administrators can review submissions, students can work on approved problems and upload solutions, and industry partners can suggest ideas and collaborate through chat.

## Features

- Public browsing of approved civic problems and reporting guidelines.
- Role-based experiences for citizens, students, industry partners, and administrators.
- Problem submission with location selection, photo uploads, and status tracking.
- Admin review and approval or rejection of reported problems.
- Student problem matching, work status tracking, and solution project uploads.
- Industry suggestions and student-industry collaboration chats.
- Demo data stored in the browser using `localStorage` and `sessionStorage`.

## Built with

- React 18 and Vite
- React Router
- Tailwind CSS
- React Hook Form
- Leaflet and React Leaflet
- Cloudinary uploads (optional)
- React Icons

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Vite prints the local URL when the development server starts. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Optional Cloudinary setup

To enable Cloudinary uploads, create a `.env` file in the project root with an unsigned upload preset:

```env
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
```

Do not put a Cloudinary API secret in frontend code. Without these values, uploads use the app's local demo behavior and are not persisted to a remote service.

## Demo accounts

Demo data is initialized in the browser on first use. The following accounts are available:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@civicsolve.com` | `admin123` |
| Citizen | `citizen1@test.com` through `citizen10@test.com` | `Test1234` |
| Student | `civil@test.com`, `civil2@test.com`, `cse@test.com`, `cse2@test.com`, `ece@test.com`, `ece2@test.com`, `eee@test.com`, `mech@test.com`, `mech2@test.com`, `it@test.com` | `Test1234` |
| Industry | `industry1@test.com` through `industry10@test.com` | `Test1234` |

Use the app's **Reset demo data** control to restore the sample data. Since the app uses browser storage, demo state is specific to the browser profile.
