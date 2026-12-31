# Aria — AI Productivity Coach Chatbot (Gemini API)

> **Capstone Project — Hacktiv8 Indonesia: AI Productivity & AI API Integration for Developers (August 2026)**

**Aria** is a full-stack AI personal productivity coach built with a **Node.js + Express** backend and a **React + Vite** Single Page Application frontend, powered by the **Google Gemini 2.0 Flash API**.

---

## Capabilities

- **Daily Task Planning & Prioritization:** Breaks ambiguous workloads into structured action items.
- **Focus & Anti-Procrastination Workflows:** Applies Pomodoro blocks, time-boxing, and deep-work strategies.
- **SMART Goal Decomposition:** Converts broad objectives into measurable weekly milestones.
- **Secure Backend Proxy Pattern:** Keeps `GEMINI_API_KEY` isolated on the Express server via `.env` — never exposed to client bundles.

---

## Project Structure

```text
.
├── backend/
│   ├── server.js          # Express API proxy handling Gemini 2.0 Flash requests
│   ├── .env.example       # Environment variable template (GEMINI_API_KEY, PORT)
│   └── package.json
├── frontend/
│   ├── src/App.jsx        # React chat interface & conversation state
│   ├── vite.config.js     # Dev server & API proxy configuration
│   └── package.json
└── All docs/
    └── AUDIT.md           # Project audit notes
```

---

## Tech Stack

- **Backend:** Node.js, Express, `@google/genai` / Google Gemini API (`gemini-2.0-flash`)
- **Frontend:** React, Vite, CSS

---

## Getting Started

### 1. Configure & Run Backend

```bash
cd backend
cp .env.example .env
# Set GEMINI_API_KEY in backend/.env
npm install
npm start
```

### 2. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

---

*Built by [Maulana Habibie](https://portofolio-maulana-habibie.vercel.app) — QA Automation & API Test Engineer.*
