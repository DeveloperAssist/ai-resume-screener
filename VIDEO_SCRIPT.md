# YouTube Video Script — AI Resume Screener

## Video Title Options:
1. **"Build an AI Resume Screener with React + FastAPI + Groq (Full Tutorial)"**
2. "I Built an AI That Rates Your Resume — Here's How (Full Project)"
3. "This AI Reads, Rates, and Rewrites Your Resume — Build It Yourself"

## Thumbnail Ideas:
- Split screen: LEFT = ugly resume PDF, RIGHT = beautiful AI-generated resume with a 92/100 score badge
- "AI RATES YOUR RESUME" in bold text with a score gauge going from red to green
- Before/after resume transformation with an arrow and "AI" label in the middle
- Screen recording of the app analyzing a resume with score appearing, overlaid with shocked reaction

## Video Tags:
```
ai resume screener, resume analyzer ai, groq llama tutorial, fastapi react project,
ai resume builder, resume scoring ai, college project 2026, python ai project,
react fastapi tutorial, groq api tutorial, llama 3.3 project, ai resume generator,
resume templates, job matching ai, portfolio project, full stack ai project
```

---

# FULL SCRIPT

---

## HOOK (0:00 - 1:00)

### [SCREEN: Recording of the finished app]

**[Upload a PDF resume via drag-and-drop]**

> **YOU (voiceover):** "Watch this. I'm going to drag a resume into this app..."

**[Score appears: 67/100, Grade: C+, issues list populates]**

> **YOU:** "And in under 5 seconds, AI just read the entire resume, scored it 67 out of 100, found 6 issues ranked by severity, and told me exactly how to fix each one."

**[Click to Match tab, paste a job description]**

> **YOU:** "Now I paste a job description... and it tells me this resume is a 43% match with a full gap analysis."

**[Click Generate, select Developer Dark template, beautiful resume appears]**

> **YOU:** "And then — it REWRITES the entire resume and renders it into a professional template. Look at that."

**[Cut to you on camera]**

> **YOU:** "Today you're building this. An AI-powered resume screener with React, FastAPI, and Groq — completely free to run. No OpenAI charges. Let's go."

**[INTRO ANIMATION — 3-5 seconds]**

---

## WHAT WE'RE BUILDING (1:00 - 2:30)

**[Screen: Show the architecture diagram]**

> **YOU:** "Here's the architecture. React frontend with TypeScript and Tailwind on the left. FastAPI backend on the right. And in the middle — Groq's free API running Llama 3.3 70B, one of the most powerful open-source models available."

**[Show the flow]**

```
React Frontend → FastAPI Backend → Groq API (Llama 3.3 70B)
     ↑                 ↓
     └── SQLite DB ────┘
```

> **YOU:** "The app does four things:"
> 1. "**Analyze** — Upload a PDF, AI extracts everything and scores it 0 to 100"
> 2. "**Match** — Compare against any job description with gap analysis"
> 3. "**Generate** — AI rewrites and improves your resume, renders it into 6 professional templates"
> 4. "**Build** — Create a resume from scratch with AI assistance"

> "And here's the kicker — Groq's API is FREE. No credit card. No usage charges. Let's set it up."

---

## SETUP (2:30 - 5:00)

**[Screen: Terminal / VS Code]**

> **YOU:** "Backend first. Create a virtual environment, install dependencies."

### Show on screen:

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

> **YOU:** "Now get your free Groq API key. Go to console.groq.com, sign up, create a key. Takes 30 seconds."

**[Show Groq console briefly — don't show actual key]**

```bash
cp .env.example .env
# Add your GROQ_API_KEY
```

> **YOU:** "Start the backend..."

```bash
uvicorn main:app --reload --port 8000
```

> **YOU:** "And in another terminal, the React frontend..."

```bash
cd frontend
npm install
npm run dev
```

> **YOU:** "Open localhost:5173 and we're ready to build."

---

## PHASE 1: BACKEND CORE — Config, Database, Models (5:00 - 12:00)

> **YOU:** "Let's start with the foundation. Three files that set everything up."

### config.py

> **YOU:** "Pydantic Settings loads everything from a .env file. Database URL, Groq API key, upload directory, max file size. One class, all your config."

**Key talking points:**
- "pydantic-settings validates your config at startup — if something's wrong, you know immediately"
- "SQLite with aiosqlite for async — zero setup, no database server needed"
- "CORS origins configured so React on :5173 can talk to FastAPI on :8000"

### database.py

> **YOU:** "Async SQLAlchemy setup. We're using aiosqlite so our API never blocks on database operations."

### models.py

> **YOU:** "Three ORM models: ResumeAnalysis stores the analysis, JobMatch stores job comparisons, and GeneratedResume stores generated content. SQLAlchemy creates these tables automatically on startup."

### schemas.py

> **YOU:** "Pydantic schemas define every request and response. This is what makes FastAPI so powerful — automatic validation, automatic docs, automatic TypeScript-friendly JSON."

---

## PHASE 2: THE AI ENGINE — claude_service.py (12:00 - 22:00) — MOST IMPORTANT

> **YOU:** "This is the core of the entire project. One file. All the AI logic. Let me walk you through it."

### PDF Text Extraction

> **YOU:** "First, we extract text from the PDF using PyMuPDF. But here's the clever part — if the PDF is scanned or image-based and has no text..."

**[Show the _extract_pdf_text and _extract_text_via_vision functions]**

> **YOU:** "...we convert the first page to an image and send it to Llama 4 Scout, a vision model. It reads the image and extracts all the text. No OCR libraries needed. The AI IS the OCR."

### Analyze Function

> **YOU:** "The analyze function sends the resume text to Llama 3.3 70B with a detailed prompt. The prompt tells the AI exactly what JSON structure to return — name, skills, education, experience, score, grade, issues with priorities."

**Highlight these prompt engineering techniques:**
- "Structured output — we define the exact JSON schema we want"
- "Scoring rubric — we give the AI clear criteria for each score range"
- "Issue severity levels — critical, high, medium, low"
- "The AI returns everything in one API call. No chaining. No multiple requests."

### Match Function

> **YOU:** "The match function takes the resume text and a job description, sends both to the AI, and gets back a match score with detailed gap analysis. It identifies missing skills, experience gaps, and gives specific recommendations."

### Generate Function

> **YOU:** "Generate takes the analyzed resume data, sends it to the AI to improve and rewrite, then renders the result into a professional HTML template. Six templates to choose from."

### Build Function

> **YOU:** "And the build function lets users create a resume from scratch. Give it your details and a target role, and the AI writes professional descriptions, adds action verbs, quantifies achievements."

---

## PHASE 3: API ROUTES (22:00 - 28:00)

> **YOU:** "Five route files, each handling one feature."

### routes/analyze.py

> **YOU:** "The analyze endpoint accepts a PDF upload, validates the file type and size, saves it, extracts text, and calls the AI. Simple, clean, and secure."

**Key points:**
- "File validation — only PDFs, max 10MB"
- "UUID filenames — no filename collisions"
- "Async all the way — non-blocking file I/O and database operations"

### routes/match.py

> **YOU:** "Match looks up a previously analyzed resume by ID, grabs its text, and sends it to the AI along with the job description. The result includes a match score, matching skills, missing skills, and recommendations."

### routes/generate.py

> **YOU:** "Generate combines AI rewriting with HTML template rendering. The AI improves the content, and we render it into beautiful HTML with professional CSS. Users download it as PDF right from the browser."

### routes/build.py

> **YOU:** "The build route takes raw user input — name, skills, education, experience — and uses AI to transform it into a polished resume with professional language."

---

## PHASE 4: REACT FRONTEND (28:00 - 38:00)

> **YOU:** "React 18 with TypeScript, Vite, and Tailwind. Five pages, five components."

### FileUpload Component

> **YOU:** "React Dropzone for drag-and-drop PDF uploads. Users can drag a file or click to browse. We validate file type on the client side before uploading."

### AnalysisPage

> **YOU:** "After upload, this page shows the full analysis — score with a visual gauge, extracted skills as tags, education and experience timeline, and a prioritized list of issues with severity badges."

### MatchPage

> **YOU:** "Paste any job description, and the match results show a compatibility score, Venn diagram of matching vs missing skills, and specific recommendations to close the gaps."

### GeneratePage

> **YOU:** "Pick from six professional templates — Modern Clean, Sidebar Professional, Minimal Elegant, Developer Dark, Executive Bold, Corporate Blue. The AI-improved resume renders live in the browser. Print to PDF to download."

**[Show all 6 templates — flip through them]**

> **YOU:** "Look at that Developer Dark template. If you're applying to a tech company, that's going to stand out."

### BuildPage

> **YOU:** "Fill in your details from scratch — the form is clean and guided. Add your target role, and the AI generates a complete professional resume."

---

## LIVE DEMO (38:00 - 43:00)

**[Screen recording — full workflow]**

### Demo 1: Analyze a Resume

> **YOU:** "Let me upload a real resume..."

**[Drag PDF, wait for analysis]**

> **YOU:** "Score: 71, Grade B-. Look at these issues — 'Missing professional summary' is critical, 'No quantified achievements' is high priority. These are actionable. You know exactly what to fix."

### Demo 2: Match Against a Job

> **YOU:** "Now let me paste a Senior React Developer job description..."

**[Paste JD, click match]**

> **YOU:** "58% match. Missing: TypeScript, GraphQL, testing experience. The AI tells you exactly what you need to add to your resume for THIS specific job."

### Demo 3: Generate Improved Resume

> **YOU:** "Now the magic. I'll select the Modern Clean template..."

**[Click generate, beautiful resume renders]**

> **YOU:** "The AI rewrote every bullet point with action verbs and quantified results. 'Managed projects' became 'Led cross-functional team of 8, delivering 3 major projects 15% under budget.' That's the difference between getting an interview and getting ignored."

### Demo 4: Build From Scratch

> **YOU:** "And for anyone starting fresh — just fill in the basics and let AI do the heavy lifting."

---

## WHAT YOU LEARNED (43:00 - 45:00)

**[Cut to you on camera]**

> **YOU:** "Here's what you just built and learned:"

> 1. "**Full-Stack Architecture** — React + FastAPI, the most in-demand stack for AI apps"
> 2. "**LLM Integration** — Using Groq's API with structured output prompts"
> 3. "**Vision AI** — Llama 4 Scout for reading image-based PDFs"
> 4. "**Prompt Engineering** — Structured JSON output, scoring rubrics, multi-step AI workflows"
> 5. "**Professional Templates** — HTML/CSS template engine with 6 designs"
> 6. "**Async Python** — Non-blocking I/O with SQLAlchemy, aiosqlite, and async Groq client"

> "This project demonstrates real-world AI engineering. Companies are hiring for exactly these skills — LLM integration, prompt engineering, full-stack AI apps."

> "Put this on your GitHub. It's a portfolio piece that shows you can build production-quality AI applications."

---

## OUTRO & CTA (45:00 - 46:30)

> **YOU:** "Here's a challenge: take this project and add a batch upload feature — analyze 10 resumes at once and rank them. That's what actual HR tech companies build."

> "Drop a comment with your resume's AI score — I want to see who gets the highest."

> "If this helped you, hit that like button. It really helps the algorithm show this to other students."

> "Subscribe for more AI projects. Next video, we're building [TEASE NEXT PROJECT]."

> "I'm [YOUR NAME], and I'll see you in the next one."

---

# VIDEO DESCRIPTION (Copy-Paste Ready)

```
Build an AI Resume Screener with React + FastAPI + Groq | Full Tutorial 2026

In this video, you'll build a complete AI-powered resume screening system from
scratch! Upload a PDF resume, and AI will analyze it, score it, match it against
job descriptions, and generate an improved version using professional templates.

Completely FREE to run — uses Groq's free API with Llama 3.3 70B.

What you'll build:
- PDF resume analysis with AI scoring (0-100)
- Job description matching with gap analysis
- AI-powered resume rewriting + 6 professional templates
- Vision AI for scanned/image-based PDFs (Llama 4 Scout)
- Full React + FastAPI stack with TypeScript

Timestamps:
0:00 - Demo (see the finished product)
1:00 - Architecture overview
2:30 - Project setup (free Groq API key)
5:00 - Phase 1: Backend foundation
12:00 - Phase 2: AI Engine (the core!)
22:00 - Phase 3: API routes
28:00 - Phase 4: React frontend
38:00 - Full live demo
43:00 - What you learned
45:00 - Challenge & next steps

Tech Stack:
- React 18 + TypeScript + Vite + Tailwind CSS
- FastAPI (Python 3.11+)
- Groq API (Llama 3.3 70B + Llama 4 Scout vision)
- SQLite (async via SQLAlchemy + aiosqlite)
- PyMuPDF for PDF parsing

Source code: [GITHUB LINK]

Prerequisites:
- Basic Python and React knowledge
- Free Groq API key (console.groq.com)

#AIResumeScreener #Groq #FastAPI #React #Python #Tutorial #2026
#CollegeProject #AI #LLM #ResumeBuilder #FullStack
```

---

# PINNED COMMENT

```
What score did your resume get? Drop it below!

Challenge: Add batch upload — analyze 10 resumes at once and rank
them by score. First person to share their GitHub link gets pinned!

Timestamps:
0:00 - See it working first
2:30 - Setup (free, no credit card)
12:00 - AI Engine (the core!)
28:00 - React Frontend
38:00 - Full Demo

Source code: [GITHUB LINK]
```
