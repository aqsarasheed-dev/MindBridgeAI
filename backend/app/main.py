import os
import time
import logging

from collections import defaultdict, deque
from threading import Lock
from pathlib import Path

import httpx

from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field

from app.wellness_agent import run_agent


BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")

SUPABASE_URL = os.environ["EXPO_PUBLIC_SUPABASE_URL"].rstrip("/")
SUPABASE_ANON_KEY = os.environ["EXPO_PUBLIC_SUPABASE_ANON_KEY"]

logger = logging.getLogger(__name__)


# --------------------------------------------------
# APP CONFIGURATION
# --------------------------------------------------

app = FastAPI(
    title="MindBridge AI API",
    description="Agentic wellness companion development API",
    version="1.0.0"
)

security = HTTPBearer(auto_error=False)


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class ChatRequest(BaseModel):

    message: str = Field(
        min_length=1,
        max_length=2000
    )


# --------------------------------------------------
# TEMPORARY CONVERSATION MEMORY
# --------------------------------------------------

conversation_memory = {}

user_locks = {}

rate_limits = defaultdict(deque)

state_lock = Lock()

MAX_REQUESTS = 10

RATE_WINDOW = 60

MAX_HISTORY = 60

SESSION_TTL = 1800


def get_user_lock(user_id: str):

    with state_lock:

        if user_id not in user_locks:

            user_locks[user_id] = Lock()

        return user_locks[user_id]


# --------------------------------------------------
# SUPABASE AUTHENTICATION
# --------------------------------------------------

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    if credentials is None:

        raise HTTPException(
            status_code=401,
            detail="Authentication required."
        )

    try:

        response = httpx.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers={
                "apikey": SUPABASE_ANON_KEY,
                "Authorization": (
                    f"Bearer {credentials.credentials}"
                )
            },
            timeout=10
        )

    except httpx.RequestError:

        raise HTTPException(
            status_code=503,
            detail="Authentication service unavailable."
        )

    if response.status_code in (401, 403):

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session."
        )

    if response.status_code != 200:

        raise HTTPException(
            status_code=503,
            detail="Authentication service unavailable."
        )

    user = response.json()

    if not user.get("id"):

        raise HTTPException(
            status_code=401,
            detail="Invalid user."
        )

    return user


# --------------------------------------------------
# RATE LIMITING
# --------------------------------------------------

def check_rate_limit(user_id: str):

    now = time.monotonic()

    with state_lock:

        requests = rate_limits[user_id]

        while requests and now - requests[0] >= RATE_WINDOW:

            requests.popleft()

        if len(requests) >= MAX_REQUESTS:

            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please try again shortly."
            )

        requests.append(now)


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health_check():

    return {
        "status": "ok",
        "service": "MindBridge AI",
        "mode": "development"
    }


# --------------------------------------------------
# CHAT ENDPOINT
# --------------------------------------------------

@app.post("/api/chat")
def chat(
    request: ChatRequest,
    user: dict = Depends(get_current_user)
):

    user_id = user["id"]

    message = request.message.strip()

    if not message:

        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    check_rate_limit(user_id)

    with get_user_lock(user_id):

        try:

            now = time.monotonic()

            session = conversation_memory.get(user_id)

            if session and now - session["updated_at"] < SESSION_TTL:

                history = session["messages"]

            else:

                history = []

            result = run_agent(
                message=message,
                history=history
            )

            messages = result.get("messages", [])

            # Keep complete tool-call exchanges together.
            # Reset history when the development limit is reached.

            conversation_memory[user_id] = {
                "messages": (
                    messages
                    if len(messages) <= MAX_HISTORY
                    else []
                ),
                "updated_at": time.monotonic()
            }

            return {
                "response": result["response"],
                "risk_level": result.get(
                    "risk_level",
                    "normal"
                ),
                "professionals": result.get(
                    "professionals"
                ) or [],
                "professional_details": result.get(
                    "professional_details"
                ),
                "action": result.get("action")
            }

        except Exception as error:

            logger.error(
                "Agent request failed: %s",
                type(error).__name__
            )

            raise HTTPException(
                status_code=502,
                detail="MindBridge AI is temporarily unavailable."
            )


# --------------------------------------------------
# CLEAR CONVERSATION
# --------------------------------------------------

@app.delete("/api/chat/history")
def clear_history(
    user: dict = Depends(get_current_user)
):

    user_id = user["id"]

    with get_user_lock(user_id):

        conversation_memory.pop(user_id, None)

    return {
        "success": True,
        "message": "Conversation cleared."
    }