MindBridge AI
Bridging minds. Building better days.
MindBridge AI is a mobile mental wellness prototype developed as part of a mobile app development internship. It provides tools for emotional reflection, relaxation and AI-assisted wellness support.
Features
Splash screen, login and registration with Supabase authentication
Home dashboard and daily wellness tips
Mood tracking with daily check-ins and weekly history
Personal journal with create, read, edit, search and delete functionality
Guided breathing exercises
AI wellness companion powered by Groq and LangGraph
Searchable demo directory of therapists, psychologists and psychiatrists
Tech Stack
Mobile: React Native, Expo, TypeScript, React Navigation
Backend: Python, FastAPI, LangGraph, Groq (GPT-OSS 20B)
Database and authentication: Supabase (PostgreSQL)
Local storage: AsyncStorage
Project Structure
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
└── README.md
```
Setup
Prerequisites
Node.js and npm
Python 3.11 or later
Expo Go on an Android device
Supabase project and Groq API key
Database
Configure email authentication in Supabase. Run `database/professionals_demo.sql` in the Supabase SQL Editor to set up the demo professional directory if it has not already been configured. Keep Row Level Security enabled.
Backend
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
Mobile App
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
API Endpoints
Method	Endpoint	Description
GET	`/health`	Backend health check
POST	`/api/chat`	Authenticated AI chat
DELETE	`/api/chat/history`	Clear server-side conversation history
Privacy and Safety
This is a development prototype, not a medical service. Professional profiles are fictional and cannot be booked. AI responses are not a substitute for professional medical advice. Mood and journal entries are stored locally using unencrypted AsyncStorage; use fictional test data only. Keep API keys and `.env` files out of version control. Never expose the Groq API key in the mobile app.
Author
Aqsa Rasheed — Mobile App Development Intern