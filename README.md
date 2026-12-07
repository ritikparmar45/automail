# FounderReach AI

**FounderReach AI** is an AI-powered cold-emailing and startup discovery platform designed for job seekers who want to connect thoughtfully with founders of Indian startups.

Built with the **MERN stack (MongoDB, Express.js, React, Node.js)**, Tailwind CSS, PDF resume parsing, weighted founder matching, optional local AI via **Ollama** (with a grounded template fallback), and **Nodemailer** test-email previews.

---

## Features

- **Authentication & Security**: JWT-based authentication, `bcryptjs` password hashing, protected frontend and backend routes, ownership checks, and safe credential handling.
- **PDF Resume Extraction & Profile Review**: Upload a PDF resume (`multer` + `pdf-parse`), extract candidate details without inventing missing facts, review and edit every field, and save to MongoDB.
- **Indian Startup & Founder Database**:
  - Pre-seeded initial dataset distinguishing **Verified Public Sources** from **Demo Records**.
  - Manual add modals for Startups and Founders.
  - Bulk CSV import (`POST /api/startups/import`) with validation and source URL tracking.
  - Search, filters, pagination, and card/table views.
- **Weighted Founder Discovery & Matching (0–100%)**:
  - Skills relevance (40%), Industry relevance (25%), Education & Experience (15%), Interests & Roles (10%), Preferred Location (10%).
  - Transparent, grounded match explanations based strictly on recorded profile and startup data.
- **Founder Profile Page**: Detailed startup and founder view with score breakdown, verification badges, shortlist toggle, and direct email studio launch.
- **AI Personalized Cold Email Studio**:
  - Uses local **Ollama** if available (`OLLAMA_URL`, `OLLAMA_MODEL`), or automatically uses a grounded template fallback.
  - Clearly indicates generation method (`Local AI (Ollama)` vs `Template Fallback`).
  - Edit subject/body, copy email, save drafts, or send a **Test Email** strictly to your own verified account email.
  - Safety guardrail: real founders are never emailed automatically.
- **Outreach Email Tracker**: Track statuses (`Draft`, `Ready to Send`, `Test Sent`, `Sent`, `Replied`, `Follow-up`, `Closed`), edit drafts, add notes, filter, search, and delete records.
- **Live Dashboard & Settings**: Real MongoDB analytics, recommended founders, recent drafts, and secure Ollama/SMTP/password settings.

---

## Technology Stack

- **Frontend**: React 18, Vite, JavaScript (ES6+), Tailwind CSS v4, React Router DOM, Axios, Lucide React, React Hot Toast
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, `pdf-parse`, `csv-parse`, Nodemailer
- **AI**: Free local **Ollama** REST API with deterministic template-based fallback (no paid API keys)

---

## Project Structure

```text
proofr/
├── .gitignore
├── README.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       └── utils/
└── server/
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── seed/
    │   ├── sample_indian_startups.csv
    │   └── seedData.js
    ├── services/
    └── utils/
```

---

## Prerequisites

- **Node.js** v18+ (tested with v22.12.0)
- **MongoDB** (Local Community Server or MongoDB Atlas connection string)
- **Ollama** (optional, for local LLM email generation)
- **SMTP Credentials** (optional, e.g., Mailtrap or Gmail App Password, for sending test emails to yourself)

---

## Installation Instructions

1. **Install backend dependencies**:
   ```bash
   cd server
   npm install
   ```

2. **Install frontend dependencies**:
   ```bash
   cd ../client
   npm install
   ```

---

## Environment Variable Setup

1. Create `server/.env` from `server/.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   MONGO_URI=mongodb://127.0.0.1:27017/founderreach_ai
   JWT_SECRET=replace_with_a_long_random_secret_string
   JWT_EXPIRES_IN=7d
   OLLAMA_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=llama3.2
   SMTP_HOST=
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=
   SMTP_PASS=
   SMTP_FROM=
   ```

2. Create `client/.env` from `client/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

---

## MongoDB Setup

- Start your local MongoDB daemon (default `mongodb://127.0.0.1:27017`), or set `MONGO_URI` in `server/.env` to a MongoDB Atlas URI.
- The server automatically seeds the initial startup & founder dataset on startup when the `startups` collection is empty.
- You can also run the seed script manually:
  ```bash
  cd server
  npm run seed
  ```

---

## Ollama Setup (Optional)

1. Install Ollama from [https://ollama.com](https://ollama.com).
2. Pull a local model:
   ```bash
   ollama pull llama3.2
   ```
3. Ensure Ollama is running (`http://127.0.0.1:11434`) or update the URL and model name inside **Settings** in the app.
4. If Ollama is not running, **FounderReach AI** automatically falls back to grounded template generation and displays `Template Fallback` in the editor.

---

## SMTP Setup (Optional)

- Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in `server/.env` or directly in the **Settings** page inside the app.
- For safe testing, you can use **Mailtrap** or a **Gmail App Password**.
- **Safety Note**: Test emails are strictly sent only to your own authenticated email address. Real founders are never emailed automatically.

---

## Running Frontend and Backend

Start the backend server (from `server/`):
```bash
npm run dev
```

Start the frontend Vite dev server (from `client/`):
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Importing the Sample Dataset

- On first boot, the backend seeds initial verifiable Indian startup records (Zerodha, Razorpay, Postman, BrowserStack, Zoho, Freshworks with `emailVerificationStatus: "unknown"`) plus clearly marked demo records.
- To test CSV bulk import, navigate to **Discover Founders → Import CSV** and either upload `server/seed/sample_indian_startups.csv` or click **Load Demo Sample CSV**.

---

## Screenshots

- *Dashboard*: Summary metrics, recommended founders, status distribution, and recent drafts.
- *My Profile*: PDF resume upload, parser review banner, and editable candidate profile.
- *Discover Founders*: Multi-filter search, weighted match percentages, verification badges, and CSV import.
- *My Campaigns*: AI Cold Email Studio with Ollama/Template indicator and test-send safety guardrail.
- *Email Tracker*: Outreach table with live status updates, notes, and edit modal.

---

## Deploying to Vercel

This repository is configured for **Vercel Multi-Service deployment** (`client` Vite frontend + `server` Express backend on one domain) via [vercel.json](vercel.json).

1. **Create a MongoDB Atlas database** (free M0 cluster) and allow network access (`0.0.0.0/0` in Atlas Network Access for Vercel serverless IPs).
2. **Push this repository to GitHub** (ensure `.env` files are never committed; `.gitignore` already excludes them).
3. **Import the root repository in Vercel**:
   - Root Directory: `.` (repository root).
   - Vercel automatically detects the `client` (Vite) and `server` (Express) services from [vercel.json](vercel.json).
4. **Add Environment Variables in Vercel Project Settings**:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a long random secret string
   - `JWT_EXPIRES_IN` = `7d`
   - Optional: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
   - Optional: `OLLAMA_URL`, `OLLAMA_MODEL` (if unreachable from Vercel, the app automatically uses its grounded template fallback)
   - Do **not** set `VITE_API_URL` on Vercel so the frontend defaults to `/api` on the same domain.
5. **Deploy**! Both your frontend (`/`) and backend (`/api/*`) will be served from your Vercel URL, and the initial dataset will seed automatically on the first request.

---

## Known Limitations

- **Scanned / Image-only PDFs**: `pdf-parse` extracts embedded PDF text; scanned image-only resumes without an OCR text layer cannot be parsed automatically and should be entered manually.
- **No Automated Email Scraping or Cold Blasting**: By design, founder emails are never scraped or fabricated, and real founders cannot be emailed automatically from the platform.
- **Local AI Speed**: When Ollama is used locally, generation latency depends on local CPU/GPU hardware; requests time out after 8 seconds and fall back to templates cleanly.
