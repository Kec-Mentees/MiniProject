# CivicSolve — Collaborative Civic Problem-Solving Platform

A frontend-only React + Vite web application connecting Citizens, Admins, Students, and Industry partners to report, verify, and solve area-level civic problems.

## Tech Stack
- **React 18 + Vite**
- **React Router DOM v6**
- **Tailwind CSS**
- **React Hook Form** (`mode: "all"`)
- **Leaflet + react-leaflet** (interactive India map pin & viewer)
- **Cloudinary** (unsigned upload widget + demo mode local compression fallback)
- **React Icons**

## Setup Steps

1. Install dependencies:
   ```bash
   npm install
   ```

2. (Optional) Configure Cloudinary unsigned uploads by creating a `.env` file in the project root:
   ```env
   VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
   VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
   ```
   > **Note:** Never place your Cloudinary API secret in frontend code. If these variables are omitted, CivicSolve runs in demo mode (compressing problem photos into small base64 previews and storing project filenames locally). For PDF/ZIP uploads on Cloudinary, ensure PDF/ZIP delivery is enabled in your Cloudinary security settings.

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Sample Accounts (Demo Data)

All sample data is seeded automatically on first load into `localStorage`. Login sessions are stored in `sessionStorage` so you can log in as different users in two separate browser tabs to test live student–industry chat.

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Admin** | `admin@civicsolve.com` | `admin123` | Predefined account (no public admin signup) |
| **Citizens** | `citizen1@test.com` – `citizen10@test.com` | `Test1234` | Report problems & track status |
| **Students** | `civil@test.com`, `civil2@test.com`, `cse@test.com`, `cse2@test.com`, `ece@test.com`, `ece2@test.com`, `eee@test.com`, `mech@test.com`, `mech2@test.com`, `it@test.com` | `Test1234` | Department-matched problem browsing & projects |
| **Industries** | `industry1@test.com` – `industry10@test.com` | `Test1234` | Multi-field industry tags (at least 2 per category) |

Use the **Reset demo data** button on the Home or Login page anytime to restore the initial 10 problems (7 approved, 2 pending, 1 rejected), 10 suggestions, 10 accepted collaborations, 10 chats, and 10 projects.

## Manual Test Checklist

### Public & Auth
- [ ] Visit `/` and `/problems` while logged out; verify only the 7 approved problems appear.
- [ ] Visit `/guidelines` ("What to Report?") and verify Good vs Bad examples.
- [ ] Sign up as Citizen, Student (requires Department), and Industry (requires Company Name + at least 1 Industry Field). Verify Admin is not available in Signup.
- [ ] Test Login validation, show/hide password toggle, case-insensitive email, and wrong-role access ("Access denied").

### Citizen
- [ ] Log in as `citizen1@test.com` and open **Submit Problem**.
- [ ] Verify real-time validation on blur (Title 10–100 chars, Description 50–500 words with >= 20 unique words, mandatory JPG/PNG/WEBP <= 5 MB photo, map pin inside India, area name >= 3 chars, people affected >= 10).
- [ ] Navigate away mid-form and verify the unsaved changes confirmation dialog appears.
- [ ] Submit a problem and confirm it shows "Pending" in **My Problems** and is hidden from public `/problems`.

### Admin
- [ ] Log in as `admin@civicsolve.com`.
- [ ] Check **Dashboard** for counts only (no percentages).
- [ ] Open **Verify Problems**, approve one pending problem and reject another (dropdown reason required) with confirmation dialogs. Confirm decisions cannot be changed afterwards.
- [ ] Open **All History** and test search/filters across Problems, Users, Student Activity, Industry Suggestions, Collab History, and read-only Chat History.
- [ ] Open **View Projects** and confirm projects are view-only.

### Student & Collaboration Chat
- [ ] Log in as `civil@test.com` in Tab 1.
- [ ] Open **Browse Problems** and confirm Civil-matched problems (`Road & Infrastructure`, `Water & Drainage`, `Public Facilities`) appear first.
- [ ] Open an approved problem where you are not yet working, click **Interested**, confirm, and verify Relevant Industries Accept/Reject buttons unlock.
- [ ] Test **Reject** + **Undo** on an industry card, then click **Accept** on an industry to open the chat immediately.
- [ ] Log in as the matching Industry (e.g., `industry1@test.com`) in Tab 2, open **Chats**, and exchange messages across tabs to verify live `storage` event sync and the admin moderation notice.
- [ ] On **My Work**, try changing status to Completed and upload a project under **Upload Project** (50–1000 words + PDF/ZIP/PPTX/DOCX or HTTPS link). Confirm status changes to Completed only after upload succeeds and cannot be reverted.

### Industry & Chatbot
- [ ] Log in as `industry1@test.com`, open **Browse Problems**, confirm matching fields appear first with `"Your field"` badge.
- [ ] Open **Add Suggestion**, submit a 30+ word suggestion on an approved problem, and verify duplicate suggestion text on the same problem is blocked.
- [ ] Test the floating **Need Help?** chatbot Q&A buttons and verify it does not cover the chat Send button on mobile viewports.
