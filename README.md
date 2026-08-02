# 🚀 Aria – AI Productivity Coach Chatbot (Gemini)

> **Final Project – AI Productivity and AI API Integration for Developers**

Aria is an AI-powered personal productivity coach built as a Single Page Application (SPA). She helps users with task planning, procrastination, time management, goal setting, and focus strategies.

This version uses **Google Gemini 2.0 Flash API** for language processing.

---

## 🎯 Use Case

**Personal Productivity Assistant** — users can chat with Aria to:

- Plan their daily tasks and priorities
- Learn and apply the Pomodoro technique
- Overcome procrastination with actionable strategies
- Set SMART goals and break them into steps
- Get focus and deep-work tips
- Manage stress and work-life balance

---

## 🏗️ Architecture

- **Backend**: Node.js + Express (handles Gemini API logic securely)
- **Frontend**: React + Vite (SPA)
- **AI API**: Google Gemini (`gemini-2.0-flash`)

```
.
├── backend/
│   ├── server.js          # Express API server (port 3001)
│   ├── .env               # GEMINI_API_KEY
│   └── package.json
├── frontend/
│   ├── src/               # React components (App.jsx)
│   ├── vite.config.js     # Dev server & proxy to backend
│   └── package.json
└── README.md
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
npm run dev
```

### 2. Frontend Setup (in a new terminal)

```bash
cd frontend
npm install
npm run dev
```

Open → **http://localhost:3000** (or whichever port Vite gives you, usually 5173 but configured to 3000).

> **Demo Mode**: If no API key is configured, Aria runs in a limited demo mode that reminds you to set up the key.

---

## 🖥️ Features

- 💬 **Conversational AI** with session memory
- ⚡ **Gemini 2.0 Flash** for fast, high-quality responses
- 🌙 **Dark mode UI** with React state management
- 🏎️ **Quick prompts** for common productivity topics
- 🔒 **API key stays server-side** (never exposed to client)

---

## 👤 Author

Built as a Final Project for **AI Productivity and AI API Integration for Developers** course.