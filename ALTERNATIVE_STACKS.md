# Building This Project With Other Tech Stacks

This guide shows how to build the same AI Resume Screener with 4 other popular tech stacks. The core idea is the same everywhere: **Claude AI does the heavy lifting** (parsing, rating, matching, generating) — you just need an API layer and a frontend.

---

## 1. Angular + Spring Boot (Java)

Best for: Students learning enterprise Java, preparing for corporate jobs.

### Architecture
```
Angular Frontend  →  Spring Boot REST API  →  Claude API
                          ↓
                     PostgreSQL / H2
```

### Backend (Spring Boot)

**Setup:**
```bash
# Use Spring Initializr (start.spring.io)
# Dependencies: Spring Web, Spring Data JPA, H2 Database, Lombok
```

**Key files:**
```
src/main/java/com/resume/
├── ResumeApplication.java
├── config/
│   └── CorsConfig.java
├── controller/
│   ├── AnalyzeController.java      // POST /api/analyze
│   ├── MatchController.java        // POST /api/match
│   └── GenerateController.java     // POST /api/generate
├── service/
│   └── ClaudeService.java          // All Claude API calls
├── model/
│   ├── ResumeAnalysis.java         // JPA Entity
│   ├── JobMatch.java
│   └── GeneratedResume.java
├── dto/
│   ├── AnalysisResponse.java
│   ├── MatchRequest.java
│   └── GenerateRequest.java
└── repository/
    ├── ResumeRepository.java       // JpaRepository interface
    └── MatchRepository.java
```

**Claude API call in Java:**
```java
// ClaudeService.java
@Service
public class ClaudeService {

    private final RestClient client = RestClient.builder()
        .baseUrl("https://api.anthropic.com/v1")
        .defaultHeader("x-api-key", apiKey)
        .defaultHeader("anthropic-version", "2023-06-01")
        .build();

    public AnalysisResult analyzeResume(byte[] pdfBytes) {
        String base64Pdf = Base64.getEncoder().encodeToString(pdfBytes);

        Map<String, Object> body = Map.of(
            "model", "claude-sonnet-4-20250514",
            "max_tokens", 4096,
            "messages", List.of(Map.of(
                "role", "user",
                "content", List.of(
                    Map.of("type", "document",
                           "source", Map.of("type", "base64",
                                            "media_type", "application/pdf",
                                            "data", base64Pdf)),
                    Map.of("type", "text", "text", ANALYZE_PROMPT)
                )
            ))
        );

        String response = client.post()
            .uri("/messages")
            .body(body)
            .retrieve()
            .body(String.class);

        // Parse JSON response into AnalysisResult
        return objectMapper.readValue(extractContent(response), AnalysisResult.class);
    }
}
```

**Controller example:**
```java
@RestController
@RequestMapping("/api")
public class AnalyzeController {

    @Autowired
    private ClaudeService claudeService;

    @Autowired
    private ResumeRepository repo;

    @PostMapping("/analyze")
    public ResponseEntity<AnalysisResponse> analyze(@RequestParam("file") MultipartFile file) {
        byte[] bytes = file.getBytes();
        AnalysisResult result = claudeService.analyzeResume(bytes);

        ResumeAnalysis entity = new ResumeAnalysis();
        entity.setFilename(file.getOriginalFilename());
        entity.setScore(result.getOverallScore());
        // ... map all fields
        repo.save(entity);

        return ResponseEntity.ok(AnalysisResponse.from(entity));
    }
}
```

### Frontend (Angular)

**Setup:**
```bash
ng new resume-screener --style=scss --routing
ng add @angular/material    # Material UI components
npm install @angular/cdk
```

**Key files:**
```
src/app/
├── app.routes.ts
├── services/
│   └── api.service.ts          // HttpClient calls to backend
├── models/
│   └── types.ts                // TypeScript interfaces
├── pages/
│   ├── upload/
│   │   └── upload.component.ts
│   ├── analysis/
│   │   └── analysis.component.ts
│   ├── match/
│   │   └── match.component.ts
│   └── generate/
│       └── generate.component.ts
└── components/
    ├── score-card/
    ├── file-upload/
    └── tips-list/
```

**API Service:**
```typescript
// api.service.ts
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  analyzeResume(file: File): Observable<AnalysisResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<AnalysisResponse>('/api/analyze', formData);
  }

  matchResume(resumeId: string, jobDescription: string): Observable<MatchResponse> {
    return this.http.post<MatchResponse>('/api/match', { resume_id: resumeId, job_description: jobDescription });
  }
}
```

---

## 2. Vue.js + Express (Node.js)

Best for: JavaScript/TypeScript-focused students. Same language everywhere.

### Architecture
```
Vue 3 Frontend  →  Express.js API  →  Claude API
                        ↓
                   SQLite (better-sqlite3)
```

### Backend (Express.js)

**Setup:**
```bash
mkdir backend && cd backend
npm init -y
npm install express multer cors dotenv @anthropic-ai/sdk better-sqlite3
npm install -D typescript @types/node @types/express tsx
```

**Key files:**
```
backend/
├── src/
│   ├── index.ts                // Express app
│   ├── claude.ts               // Claude API service
│   ├── db.ts                   // SQLite setup
│   └── routes/
│       ├── analyze.ts
│       ├── match.ts
│       └── generate.ts
├── package.json
└── tsconfig.json
```

**Claude service in Node.js:**
```typescript
// claude.ts
import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';

const client = new Anthropic();

export async function analyzeResume(filePath: string) {
  const pdfBuffer = fs.readFileSync(filePath);
  const base64Pdf = pdfBuffer.toString('base64');

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'document',
          source: { type: 'base64', media_type: 'application/pdf', data: base64Pdf },
        },
        { type: 'text', text: ANALYZE_PROMPT },
      ],
    }],
  });

  return JSON.parse(message.content[0].text);
}
```

**Route example:**
```typescript
// routes/analyze.ts
import { Router } from 'express';
import multer from 'multer';
import { analyzeResume } from '../claude';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.post('/api/analyze', upload.single('file'), async (req, res) => {
  const result = await analyzeResume(req.file.path);
  // Save to DB, return response
  res.json(result);
});

export default router;
```

### Frontend (Vue 3)

**Setup:**
```bash
npm create vue@latest frontend -- --typescript --router --pinia
cd frontend
npm install axios
npm install -D tailwindcss postcss autoprefixer
```

**Key files:**
```
frontend/src/
├── App.vue
├── router/index.ts
├── stores/resume.ts            // Pinia store for shared state
├── api/client.ts               // Axios wrapper
├── views/
│   ├── UploadView.vue
│   ├── AnalysisView.vue
│   ├── MatchView.vue
│   └── GenerateView.vue
└── components/
    ├── FileUpload.vue
    ├── ScoreCard.vue
    └── TipsList.vue
```

**Vue component example:**
```vue
<!-- FileUpload.vue -->
<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ select: [file: File] }>()
const dragActive = ref(false)

function onDrop(e: DragEvent) {
  dragActive.value = false
  const file = e.dataTransfer?.files[0]
  if (file?.type === 'application/pdf') emit('select', file)
}
</script>

<template>
  <div
    @dragover.prevent="dragActive = true"
    @dragleave="dragActive = false"
    @drop.prevent="onDrop"
    :class="['border-2 border-dashed rounded-xl p-12 text-center cursor-pointer',
             dragActive ? 'border-indigo-400 bg-indigo-50' : 'border-gray-300']"
  >
    <p class="text-lg font-medium">Drag & drop your resume (PDF)</p>
  </div>
</template>
```

---

## 3. Next.js (Full-Stack)

Best for: Students who want the simplest setup — one project, one deployment.

### Architecture
```
Next.js App
├── Frontend (React + Server Components)
├── API Routes / Server Actions  →  Claude API
└── Prisma ORM  →  SQLite
```

### Setup
```bash
npx create-next-app@latest resume-screener --typescript --tailwind --app --src-dir
cd resume-screener
npm install @anthropic-ai/sdk prisma @prisma/client
npx prisma init --datasource-provider sqlite
```

### Key files
```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                    // Upload page
│   ├── analysis/page.tsx           // Analysis results
│   ├── match/page.tsx
│   ├── generate/page.tsx
│   └── api/
│       ├── analyze/route.ts        // POST handler
│       ├── match/route.ts
│       ├── generate/route.ts
│       └── templates/route.ts
├── lib/
│   ├── claude.ts                   // Claude API service
│   └── db.ts                       // Prisma client
├── components/
│   ├── FileUpload.tsx
│   ├── ScoreCard.tsx
│   └── TipsList.tsx
└── prisma/
    └── schema.prisma
```

**API Route example:**
```typescript
// src/app/api/analyze/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { analyzeResume } from '@/lib/claude'
import { prisma } from '@/lib/db'

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File
  const buffer = Buffer.from(await file.arrayBuffer())

  const result = await analyzeResume(buffer)

  const record = await prisma.resumeAnalysis.create({
    data: {
      filename: file.name,
      score: result.overall_score,
      // ... all fields
    },
  })

  return NextResponse.json(record)
}
```

**Prisma schema:**
```prisma
model ResumeAnalysis {
  id             String   @id @default(uuid())
  filename       String
  candidateName  String?
  email          String?
  skills         String   // JSON stored as string
  score          Int      @default(0)
  grade          String   @default("N/A")
  issues         String   // JSON
  createdAt      DateTime @default(now())
  matches        JobMatch[]
}
```

**Key advantage:** No separate backend. API routes and pages coexist. Deploy to Vercel with one click.

---

## 4. SvelteKit + Django

Best for: Students comfortable with Python who want a modern, fast frontend.

### Architecture
```
SvelteKit Frontend  →  Django REST API  →  Claude API
                            ↓
                        SQLite (built-in)
```

### Backend (Django)

**Setup:**
```bash
pip install django djangorestframework anthropic
django-admin startproject resume_api .
python manage.py startapp screener
```

**Key files:**
```
screener/
├── models.py               # Django ORM models
├── serializers.py           # DRF serializers
├── views.py                 # API views
├── urls.py
└── claude_service.py        # Claude API calls
```

**Django view:**
```python
# views.py
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from .claude_service import analyze_resume
from .models import ResumeAnalysis

@api_view(['POST'])
@parser_classes([MultiPartParser])
def analyze(request):
    file = request.FILES['file']
    pdf_bytes = file.read()

    result = analyze_resume(pdf_bytes)

    record = ResumeAnalysis.objects.create(
        filename=file.name,
        candidate_name=result.get('candidate_name'),
        score=result.get('overall_score', 0),
        # ... all fields stored as JSON
        raw_data=result,
    )

    return Response(ResumeAnalysisSerializer(record).data)
```

### Frontend (SvelteKit)

**Setup:**
```bash
npx sv create frontend   # Choose Skeleton, TypeScript
cd frontend
npm install tailwindcss   # Follow Svelte + Tailwind guide
```

**Key files:**
```
src/
├── routes/
│   ├── +page.svelte            // Upload page
│   ├── analysis/+page.svelte
│   ├── match/+page.svelte
│   └── generate/+page.svelte
├── lib/
│   ├── api.ts                  // Fetch wrapper
│   └── types.ts
└── components/
    ├── FileUpload.svelte
    ├── ScoreCard.svelte
    └── TipsList.svelte
```

**Svelte component example:**
```svelte
<!-- ScoreCard.svelte -->
<script lang="ts">
  export let score: number;
  export let grade: string;

  $: color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444';
  $: circumference = 2 * Math.PI * 45;
  $: offset = circumference - (score / 100) * circumference;
</script>

<div class="bg-white rounded-xl border p-6 flex flex-col items-center">
  <svg class="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="45" fill="none" stroke="#f3f4f6" stroke-width="8" />
    <circle cx="50" cy="50" r="45" fill="none" stroke={color} stroke-width="8"
            stroke-dasharray={circumference} stroke-dashoffset={offset} />
  </svg>
  <span class="text-3xl font-bold" style:color>{score}</span>
  <span class="px-3 py-1 rounded-full text-white text-sm font-bold"
        style:background-color={color}>{grade}</span>
</div>
```

---

## Quick Comparison

| Feature | React + FastAPI | Angular + Spring | Vue + Express | Next.js | Svelte + Django |
|---------|----------------|-----------------|---------------|---------|-----------------|
| Languages | TS + Python | TS + Java | TS + TS | TS | TS + Python |
| Separate backend? | Yes | Yes | Yes | No | Yes |
| Setup complexity | Medium | High | Low | Lowest | Medium |
| Bundle size | Medium | Large | Small | Medium | Smallest |
| Learning curve | Medium | Steep | Gentle | Medium | Gentle |
| Job market | Very high | Enterprise | Growing | Very high | Growing |
| Best for | General | Corporate | Startups | Solo/MVP | Performance |

## The Claude API Part is Identical

No matter which stack you pick, the Claude API call is the same:

1. Read the PDF file as bytes
2. Base64-encode it
3. Send to `POST https://api.anthropic.com/v1/messages` with the PDF as a `document` content block
4. Parse the JSON response

The only difference is the HTTP client you use (`httpx` in Python, `fetch` in Node.js, `RestClient` in Java).

**Anthropic has official SDKs for:**
- Python: `pip install anthropic`
- Node.js/TypeScript: `npm install @anthropic-ai/sdk`
- Java: Use the REST API directly (or community SDK)

---

## Getting Started

1. Pick the stack you're most comfortable with
2. Copy the backend structure from above
3. Copy `claude_service` / `claude.ts` — this is the most important file
4. Reuse the resume HTML templates from `backend/templates/` (they're pure HTML/CSS, works in any stack)
5. Build the frontend following the component structure shown
6. Set your `ANTHROPIC_API_KEY` environment variable
7. Run both backend and frontend, upload a PDF, and watch the magic happen
