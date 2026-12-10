# AI Resume Screener - Setup Guide

## Project Overview

An AI-powered resume screening system built with **React + FastAPI + Groq AI (Llama 3.3)**. Upload a PDF resume and the AI will extract all information, rate it on a 0-100 scale, find issues with prioritized suggestions, match it against any job description with gap analysis, and generate an improved resume using 6 professional HTML/CSS templates. The system also supports building a resume from scratch with AI assistance.

The backend uses Groq's free API with Llama 3.3 70B for text analysis and Llama 4 Scout (vision model) for scanned/image-based PDFs -- no OCR libraries needed. PDFs are parsed with PyMuPDF for text extraction, with automatic fallback to vision-based extraction when text content is absent.

## Prerequisites

| Requirement | Version | Purpose |
|-------------|---------|---------|
| Python | 3.11+ | Backend runtime |
| Node.js | 18+ | Frontend build tooling |
| npm | 9+ | Package management |
| Groq API Key | Free | AI analysis (Llama 3.3 70B + Llama 4 Scout) |

## Quick Start

### 1. Get a Groq API Key (Free)

Sign up at [console.groq.com](https://console.groq.com) and create an API key. Groq offers a generous free tier -- no credit card required.

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Linux/Mac
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and set your GROQ_API_KEY
```

**`.env` configuration:**

```env
GROQ_API_KEY=gsk_your-groq-api-key-here
GROQ_MODEL=llama-3.3-70b-versatile
```

### 3. Start the Backend

```bash
cd backend
uvicorn main:app --reload --port 8000
```

The API will be available at http://localhost:8000 with interactive docs at http://localhost:8000/docs.

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies API calls to backend on :8000)
npm run dev
```

Open http://localhost:5173 in your browser.

## Available Scripts/Commands

| Command | Directory | Description |
|---------|-----------|-------------|
| `uvicorn main:app --reload --port 8000` | `backend/` | Start API with hot reload |
| `npm run dev` | `frontend/` | Start React dev server on :5173 |
| `npm run build` | `frontend/` | Production build |
| `npm run preview` | `frontend/` | Preview production build |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/analyze` | Upload a PDF resume, get AI analysis (score, skills, issues) |
| `POST` | `/api/match` | Match an analyzed resume against a job description |
| `POST` | `/api/generate` | Generate an improved resume with a selected template |
| `POST` | `/api/build` | Build a resume from scratch with AI assistance |
| `POST` | `/api/score` | Score raw resume content |
| `GET` | `/api/templates` | List all 6 available resume templates |
| `GET` | `/health` | Health check |

## Project Structure

```
01-AI-Resume-Screener/
├── backend/
│   ├── main.py                  # FastAPI app entry point + lifespan
│   ├── config.py                # Pydantic settings (env vars)
│   ├── database.py              # Async SQLAlchemy engine + session
│   ├── models.py                # ORM models (ResumeAnalysis, JobMatch, GeneratedResume)
│   ├── schemas.py               # Pydantic request/response schemas
│   ├── claude_service.py        # ALL Groq AI logic (analyze, match, generate, build)
│   ├── routes/
│   │   ├── analyze.py           # POST /api/analyze — PDF upload + AI analysis
│   │   ├── match.py             # POST /api/match — job description matching
│   │   ├── generate.py          # POST /api/generate — improved resume generation
│   │   ├── build.py             # POST /api/build — build resume from scratch
│   │   └── templates.py         # GET /api/templates — list templates
│   ├── templates/
│   │   ├── __init__.py          # Template renderer (HTML generation)
│   │   └── css.py               # 6 professional template CSS designs
│   ├── requirements.txt
│   ├── .env.example
│   └── uploads/                 # Uploaded PDFs (auto-created)
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # React Router setup
│   │   ├── api/                 # API client + TypeScript types
│   │   ├── components/
│   │   │   ├── FileUpload.tsx   # Drag-and-drop PDF upload
│   │   │   ├── Layout.tsx       # App layout wrapper
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ScoreCard.tsx    # Visual score display
│   │   │   └── TipsList.tsx     # Improvement suggestions
│   │   └── pages/
│   │       ├── HomePage.tsx     # Landing page
│   │       ├── AnalysisPage.tsx # Resume analysis view
│   │       ├── MatchPage.tsx    # Job matching view
│   │       ├── GeneratePage.tsx # Resume generation view
│   │       └── BuildPage.tsx    # Build from scratch view
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Resume Templates

The system includes 6 professional HTML/CSS resume templates:

| Template | Style Description |
|----------|-------------------|
| Modern Clean | Grid layout, horizontal rules, skill tags |
| Sidebar Professional | Dark sidebar with contact info and skills |
| Minimal Elegant | Ultra-clean design, wide letter-spacing |
| Developer Dark | Catppuccin dark theme, monospace, terminal-style |
| Executive Bold | Accent bar header, two-column body |
| Corporate Blue | Blue gradient section headers |

## Key Concepts

### AI-Powered Analysis Pipeline

1. **PDF Upload** -- User uploads a PDF resume via the React frontend
2. **Text Extraction** -- PyMuPDF extracts text from the PDF. If text is empty (scanned/image PDF), the system falls back to Llama 4 Scout vision model
3. **AI Analysis** -- Groq's Llama 3.3 70B analyzes the resume text, extracting structured data (name, skills, education, experience) and providing a score (0-100) with a letter grade
4. **Job Matching** -- The AI compares resume text against a job description, calculating a match score and identifying skill gaps
5. **Resume Generation** -- The AI rewrites and improves the resume content, which is then rendered into one of 6 professional HTML/CSS templates
6. **Download** -- The generated resume can be downloaded as PDF via browser print

### Scoring System

- **90-100 (A+/A):** Exceptional -- quantified achievements, clean formatting
- **75-89 (B+/B):** Strong -- good content with minor improvements needed
- **60-74 (C+/C):** Average -- missing key sections or weak descriptions
- **Below 60 (D/F):** Needs significant work

### Issue Priorities

Issues are categorized as `critical`, `high`, `medium`, or `low` to help users prioritize improvements.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `GROQ_API_KEY` error on startup | Ensure your `.env` file exists in `backend/` with a valid Groq API key |
| CORS errors in browser | Make sure both backend (:8000) and frontend (:5173) are running. Check `ALLOWED_ORIGINS` in config |
| "Only PDF files are accepted" | The system only accepts `.pdf` files. Convert other formats first |
| File size error | Default max is 10MB. Adjust `MAX_FILE_SIZE_MB` in `.env` if needed |
| Vision fallback not working | Scanned PDFs use Llama 4 Scout. Ensure your Groq API key has access to vision models |
| SQLite lock errors | Only run one instance of the backend at a time |
| Frontend can't reach API | Vite proxies to `:8000` by default. Check `vite.config.ts` proxy settings |
| `ModuleNotFoundError: fitz` | Install PyMuPDF: `pip install PyMuPDF` (the package name differs from the import) |
