# Aria – Project Audit Report

**Date:** 2026-08-01  
**Auditor:** Senior Dev (Cline)  
**Project:** Aria AI Productivity Coach Chatbot  
**Stack:** Node.js + Express (backend) · React + Vite (frontend) · Gemini 2.0 Flash API

---

## 1. Project Structure

```
Final Project/
├── backend/
│   ├── server.js          # Express API, Gemini integration
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── vite.config.js     # Dev server port 3000, proxy → 3005
│   └── src/
│       ├── main.jsx
│       ├── App.jsx        # Main chat UI
│       ├── App.css
│       └── index.css
├── docs/
│   └── AUDIT.md           # ← this file
└── README.md
```

---

## 2. Bugs Found & Fixed

### BUG-01 · CRITICAL · Port mismatch in `.env.example`
| | |
|---|---|
| **File** | `backend/.env.example` |
| **Symptom** | Copying `.env.example` → `.env` as instructed in README sets `PORT=3001`. Backend `server.js` defaults to `3005`. Vite proxy targets `localhost:3005`. Result: frontend gets `502 Bad Gateway` for every chat request. |
| **Root cause** | `.env.example` had `PORT=3001` but server default and Vite proxy both use `3005`. |
| **Fix** | Changed `.env.example` `PORT=3001` → `PORT=3005`. |
| **Status** | ✅ Fixed |

---

### BUG-02 · CRITICAL · `role: 'bot'` not recognized as Gemini `"model"` role
| | |
|---|---|
| **File** | `backend/server.js` line 38 |
| **Symptom** | Multi-turn conversation history is corrupted. Bot replies stored with `role: 'bot'` get re-sent to Gemini as `role: "user"`, making Gemini see duplicate consecutive user turns → Gemini returns error or gives incoherent reply. |
| **Root cause** | Mapping condition was `msg.role === "assistant" \|\| msg.role === "model"`. Frontend sends `role: 'bot'`, which fell through to `"user"`. |
| **Fix** | Added `\|\| msg.role === "bot"` to the model role mapping. |
| **Status** | ✅ Fixed |

---

### BUG-03 · HIGH · `system_instruction.parts` wrong format
| | |
|---|---|
| **File** | `backend/server.js` line 46 |
| **Symptom** | System prompt (Aria's personality) silently ignored or causes Gemini API 400 error. Aria behaves like a generic chatbot. |
| **Root cause** | `parts: { text: SYSTEM_INSTRUCTION }` — `parts` must be an **array**. Correct: `parts: [{ text: SYSTEM_INSTRUCTION }]`. |
| **Fix** | Changed object to array. |
| **Status** | ✅ Fixed |

---

### BUG-04 · HIGH · `[object Object]` in rendered messages
| | |
|---|---|
| **File** | `frontend/src/App.jsx` line 112 (original) |
| **Symptom** | Every bot message ends with literal text `[object Object]`. |
| **Root cause** | `formatText` returned React `<span>` elements. Then `.map(el => el.props.children.join(''))` coerced the `<br/>` React element object to string `[object Object]`. |
| **Fix** | Rewrote `formatText` to return a plain HTML string (`\n` → `<br/>`) used directly in `dangerouslySetInnerHTML`. |
| **Status** | ✅ Fixed (prior session) |

---

### BUG-05 · HIGH · XSS vulnerability on user messages
| | |
|---|---|
| **File** | `frontend/src/App.jsx` |
| **Symptom** | User input like `<img src=x onerror=alert(1)>` or `<script>` injected into DOM via `dangerouslySetInnerHTML`. |
| **Root cause** | `dangerouslySetInnerHTML={{ __html: formatText(msg.content) }}` applied to ALL messages including user input. `formatText` does string replacement but no HTML escaping. |
| **Fix** | User messages rendered as React text node (`<span>{msg.content}</span>`) — React auto-escapes. Only bot messages use `dangerouslySetInnerHTML`. |
| **Status** | ✅ Fixed |

---

### BUG-06 · MEDIUM · Textarea does not auto-resize
| | |
|---|---|
| **File** | `frontend/src/App.jsx`, `frontend/src/App.css` |
| **Symptom** | Textarea stays 1 row tall regardless of content. Multi-line messages require internal scroll; user cannot see full input. |
| **Root cause** | `rows="1"` set but no JavaScript to grow height as content expands. CSS `max-height: 140px` set but unreachable via natural grow. |
| **Fix** | Added `onInput` handler: `e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'`. Also resets to `auto` on message send. |
| **Status** | ✅ Fixed |

---

## 3. Security Findings (Not Fixed — Deferred)

| ID | Severity | Finding | Recommendation |
|----|----------|---------|----------------|
| SEC-01 | Medium | `app.use(cors())` allows all origins | Restrict to `localhost` in dev; configure whitelist in prod |
| SEC-02 | Medium | No rate limiting on `/api/chat` | Add `express-rate-limit` (e.g., 20 req/min per IP) to prevent API key abuse |
| SEC-03 | Low | No max payload / message count validation | Limit `messages.length` (e.g., 50) and `content` length (e.g., 2000 chars) to cap token cost |

---

## 4. Code Quality Findings (Not Fixed — Deferred)

| ID | Severity | Finding | Recommendation |
|----|----------|---------|----------------|
| CQ-01 | Low | `npm run dev` falls back to `node` if `nodemon` absent | `nodemon` updated to fallback `\|\| node server.js` |
| CQ-02 | Low | README says backend runs on port `3001` (now corrected to `3005`) | README port reference updated |
| CQ-03 | Low | No `engines` field in `package.json` | Add `"engines": { "node": ">=18" }` to document Node requirement |
| CQ-04 | Low | Frontend has no error boundary | Add React `<ErrorBoundary>` to catch render crashes gracefully |
| CQ-05 | Low | No `.gitignore` | Add `.gitignore` to exclude `node_modules/`, `.env`, `dist/` |

---

## 5. Architecture Notes

- **API key security**: ✅ Key is server-side only; never exposed to client.
- **Conversation memory**: ✅ Full message history sent each request (stateless backend).
- **Demo mode**: ✅ Graceful degradation when no API key configured.
- **Proxy setup**: ✅ Vite dev proxy correctly forwards `/api/*` to backend at `localhost:3005`.

---

## 6. Todo List (Remaining Work)

### High Priority
- [ ] **SEC-01** Add CORS origin whitelist (restrict to `localhost:3000` in dev)
- [ ] **SEC-02** Add `express-rate-limit` middleware to `/api/chat`
- [ ] **SEC-03** Validate `messages.length <= 50` and `content.length <= 2000` in backend

### Medium Priority
- [ ] **CQ-04** Add React `ErrorBoundary` component wrapping `<App />`
- [ ] **CQ-05** Add `.gitignore` (exclude `node_modules`, `.env`, `dist`)
- [ ] **CQ-03** Add `"engines": { "node": ">=18" }` to both `package.json` files

### Low Priority / Nice to Have
- [ ] Add "Clear chat" button to reset conversation
- [ ] Add copy-to-clipboard button on bot messages
- [ ] Persist conversation to `localStorage` so chat survives page refresh
- [ ] Add loading skeleton/shimmer instead of typing dots
- [ ] Add keyboard shortcut hint (`Shift+Enter` for newline) in placeholder text

---

## 7. How to Run

```bash
# Terminal 1 — Backend
cd backend
cp .env.example .env          # then edit .env with your GEMINI_API_KEY
npm install
npm run dev                   # runs on localhost:3005

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev                   # opens at localhost:3000
```

App: **http://localhost:3000**

---

## 8. Test Results

| Test | Method | Result |
|------|--------|--------|
| Demo mode (no API key) | Load app, send message | ✅ Returns demo banner + Aria intro message |
| User message renders safely | Send `<script>alert(1)</script>` | ✅ Renders as plain text, no XSS |
| Bot message markdown | Receive `**bold** and *italic*` | ✅ Renders `<strong>` and `<em>` |
| Multi-line bot response | Receive text with `\n` | ✅ Renders `<br/>` line breaks |
| Quick prompt buttons | Click any quick prompt | ✅ Sends message, shows in chat |
| Textarea auto-resize | Type 3+ lines | ✅ Grows up to 140px then scrolls |
| Textarea resets on send | Type multi-line, press Enter | ✅ Collapses back to 1 row |
| Scroll to bottom | Send several messages | ✅ Chat scrolls to latest message |
| Typing indicator | Send message, before reply | ✅ Animated dots appear |
| Port config | Copy `.env.example` → `.env` | ✅ Backend starts on 3005, proxy works |