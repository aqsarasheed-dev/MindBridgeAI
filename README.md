<div align="center">

# MindBridge AI

### Bridging minds. Building better days.

*A mobile wellness companion for reflection, relaxation and AI-assisted support.*

![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-655B96?style=flat-square)

[Features](#features) · [Screenshots](#app-screenshots) · [Architecture](#architecture) · [Setup](#setup) · [API](#api-endpoints)

</div>

---

## Overview

MindBridge AI is a mental wellness mobile prototype developed during a mobile app development internship. It brings daily emotional check-ins, personal journaling, guided breathing and an agentic AI companion together in a calm, accessible interface.

## Features

| Feature | Description |
| :--- | :--- |
| 🔐 Authentication | Supabase email login and registration with input validation. |
| 🏠 Home | Personalized dashboard, daily wellness tips and quick access to activities. |
| 🌿 Mood Tracker | Emoji-based daily check-ins, weekly overview and persistent mood history. |
| 📓 Personal Journal | Create, read, edit, search and delete locally stored entries. |
| 🫧 Guided Breathing | Animated relaxation, box breathing and balanced breathing exercises. |
| 💬 AI Companion | Real LLM conversations powered by Groq and LangGraph, with tool-assisted responses. |
| 🤝 Find Support | Search and filter fictional therapist, psychologist and psychiatrist profiles. |

## App Screenshots

<!-- Add the actual Android screenshots to the screenshots/ folder using these filenames. -->

<div align="center">

| Splash | Login | Sign Up |
| :---: | :---: | :---: |
| <img src="screenshots/splash screen.png" width="220" alt="Splash screen"> | <img src="screenshots/login screen.png" width="220" alt="Login screen"> | <img src="screenshots/signup screen.png" width="220" alt="Registration screen"> |

| Home | Mood Tracker | Journal |
| :---: | :---: | :---: |
| <img src="screenshots/home screen.png" width="220" alt="Home dashboard"> | <img src="screenshots/mood tracker screen.png" width="220" alt="Mood tracker"> | <img src="screenshots/journal screen.png" width="220" alt="Personal journal"> |

| Breathing | AI Chat | Find Support |
| :---: | :---: | :---: |
| <img src="screenshots/breathing exercise screen.png" width="220" alt="Breathing exercise"> | <img src="screenshots/ ai chat screen.png" width="220" alt="AI companion"> | <img src="screenshots/therapist screen.png" width="220" alt="Professional directory"> |

</div>

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| Mobile | React Native, Expo, TypeScript, React Navigation |
| UI & animation | React Native Reanimated, Expo Haptics |
| API | Python, FastAPI, Uvicorn |
| Agentic AI | LangGraph, LangChain, Groq — GPT-OSS 20B |
| Authentication & database | Supabase Auth, PostgreSQL, Row Level Security |
| Local persistence | AsyncStorage |

## Architecture

```mermaid
flowchart TD
    A[Expo Mobile App] --> B[Supabase Auth]
    A --> C[AsyncStorage: Mood and Journal]
    A --> D[Supabase Demo Directory]
    A -->|Bearer token| E[FastAPI]
    E -->|Validate session| B
    E --> F[LangGraph Wellness Agent]
    F --> G[Groq GPT-OSS 20B]
    F --> H[Professional Search and Details]
    H --> D
    F --> I[Breathing Recommendation]
```

The AI agent uses a safety-check node, conversational LLM and tool execution loop. Professional recommendations are retrieved from the demo directory rather than generated as factual profiles. Mood and journal data remain on the device.

## Project Structure

```text
MindBridgeAI/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   └── wellness_agent.py
│   └── requirements.txt
├── frontend/
│   └── mobile/
│       ├── src/
│       └── package.json
├── database/
│   └── professionals_demo.sql
├── screenshots/
└── README.md
```

## Setup

### Prerequisites

- Node.js and npm
- Python 3.11 or later
- Expo Go on an Android device
- Supabase project and Groq API key

### Database

Configure email authentication in Supabase. Run `database/professionals_demo.sql` in the Supabase SQL Editor to set up the demo professional directory if it has not already been configured. Keep Row Level Security enabled.

### Backend

From the project root, run the following in Windows PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Create `backend/.env`:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

Start the backend:

```powershell
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Health check: `http://localhost:8000/health`

API documentation: `http://localhost:8000/docs`

### Mobile App

Open a separate terminal from the project root:

```powershell
cd frontend/mobile
npm install
```

Create `frontend/mobile/.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_API_URL=http://YOUR_LAPTOP_IP:8000
```

Replace `YOUR_LAPTOP_IP` with your computer's local Wi-Fi IPv4 address.

```powershell
npx tsc --noEmit
npx expo start --clear --lan
```

Connect the phone and computer to the same Wi-Fi network and scan the QR code using Expo Go. Keep the backend running for AI Chat.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Backend health check |
| POST | `/api/chat` | Authenticated AI chat |
| DELETE | `/api/chat/history` | Clear server-side conversation history |

## Privacy and Safety

This is a development prototype, not a medical service. Professional profiles are fictional and cannot be booked. AI responses are not a substitute for professional medical advice. Mood and journal entries are stored locally using unencrypted AsyncStorage; use fictional test data only. Keep API keys and `.env` files out of version control. Never expose the Groq API key in the mobile app.

---

<div align="center">

**Developed by Aqsa Rasheed**  
Mobile App Development Intern

*Bridging minds. Building better days.*

</div>
