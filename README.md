# AI Resume Screener

An AI-powered resume screening system built with **React + FastAPI + Groq (Llama 3.3)**. Free to run: Groq's free tier needs no credit card.

▶ Full build on video: https://www.youtube.com/watch?v=TIhtIbX1DOQ

Upload a PDF resume and the AI will:
- **Extract** all information (name, skills, education, experience, certifications)
- **Rate** the resume (0-100 score with grade)
- **Find issues** and suggest improvements (prioritized by severity)
- **Match** against any job description with gap analysis
- **Advise** on any job description: career tips, ATS keywords and project ideas
- **Build** a tailored resume for a job description, or from scratch
- **Generate** an improved resume using 6 professional templates

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| Backend API | FastAPI (Python 3.11+) |
| AI Engine | Groq API: Llama 3.3 70B, plus Llama 4 Scout (vision) for scanned PDFs |
| PDF Reading | PyMuPDF |
| Database | SQLite (async, via SQLAlchemy + aiosqlite) |
| Resume Templates | 6 professional HTML/CSS designs |

## Project Structure

```
├── backend/                    # FastAPI backend
│   ├── main.py                 # App entry point
│   ├── config.py               # Settings (env vars)
│   ├── database.py             # SQLAlchemy async setup
│   ├── models.py               # ORM models
│   ├── schemas.py              # Pydantic request/response
│   ├── claude_service.py       # ALL the AI logic (Groq), the core
│   ├── routes/
│   │   ├── analyze.py          # POST /api/analyze
│   │   ├── match.py            # POST /api/match
│   │   ├── generate.py         # POST /api/generate, /api/render
│   │   ├── build.py            # POST /api/build, /api/score
│   │   ├── jd_advisor.py       # POST /api/jd-advisor, /api/build-for-jd
│   │   └── templates.py        # GET  /api/templates
│   └── templates/              # Resume HTML templates
│       ├── __init__.py         # Template renderer
│       └── css.py              # 6 template CSS designs
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api/                # API client + types
│   │   ├── components/         # Reusable UI components
│   │   └── pages/              # Route pages
│   └── package.json
├── ALTERNATIVE_STACKS.md       # How to build with Angular, Vue, Next.js, Svelte
└── README.md
```

## Quick Start

### 1. Get a free Groq API key

Sign up at [console.groq.com](https://console.groq.com) and create an API key (free, no credit card).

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
# Edit .env and add your GROQ_API_KEY

# Run the server
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run dev server (proxies API calls to backend)
npm run dev
```

Open http://localhost:5173 in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Upload PDF, get AI analysis |
| POST | `/api/match` | Match resume against job description |
| POST | `/api/generate` | Generate improved resume with template |
| POST | `/api/jd-advisor` | Career tips, ATS keywords and project ideas for a job description |
| POST | `/api/build-for-jd` | Build a resume tailored to a job description |
| POST | `/api/build` | Build a resume from your details |
| POST | `/api/score` | Score a resume |
| POST | `/api/render` | Render a resume into a template |
| GET | `/api/templates` | List available resume templates |
| GET | `/health` | Health check |

## How It Works

1. **Upload** a PDF resume
2. PyMuPDF pulls out the text; a scanned (image) PDF goes to the Llama 4 Scout vision model instead
3. Llama 3.3 extracts structured data, rates the resume, finds issues
4. **Match** against a job description: the AI compares them and finds the gaps
5. **Generate** an improved version: the AI rewrites it with better phrasing, then it's rendered into a professional HTML template
6. **Download** as PDF via browser print

## Resume Templates

| Template | Style |
|----------|-------|
| Modern Clean | Grid layout, horizontal rules, skill tags |
| Sidebar Professional | Dark sidebar with contact & skills |
| Minimal Elegant | Ultra-clean, wide letter-spacing |
| Developer Dark | Catppuccin dark theme, monospace, terminal-style |
| Executive Bold | Accent bar header, two-column body |
| Corporate Blue | Blue gradient section headers |

## Alternative Stacks

See [ALTERNATIVE_STACKS.md](ALTERNATIVE_STACKS.md) for how to build this project with:
- **Angular + Spring Boot** (Java)
- **Vue.js + Express** (Node.js)
- **Next.js** (full-stack)
- **SvelteKit + Django** (Python)

## Why an LLM instead of traditional NLP?

| Traditional (spaCy + NLTK + scikit-learn) | LLM (Groq) |
|---|---|
| 800+ lines of regex parsing | 1 API call |
| Fails on unusual layouts | Understands any format |
| Keyword matching only | Semantic understanding |
| 20+ Python dependencies | 1 AI dependency (`groq`) |
| Can't generate content | Writes improved resumes |
| Requires training data | Works out of the box |
