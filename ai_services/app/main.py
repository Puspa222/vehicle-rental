import json
import os

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.llm.models import ask_llm

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")
# The admin JWT token used by the AI service to call protected Go endpoints.
AI_SERVICE_TOKEN = os.getenv("AI_SERVICE_TOKEN", "")

app = FastAPI(
    title="Vendor Verification AI Service",
    description="AI Service for automated Vendor / Business KYC Verification",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "AI Service is healthy"}


@app.get("/ask")
def ai_verify(business_id: str):
    """
    Runs the full AI verification workflow for the given business ID.

    Steps:
      1. Passes the business_id to the LangGraph agent.
      2. The agent internally uses fetch_details(business_id) to pull all data
         from the Go backend, then runs the complete verification pipeline.
      3. The final answer + step summary are stored in the Go backend via
         POST /ai/summary.
      4. Returns the result to the caller.

    Query param:
        business_id (str): The business_details.id from the Go backend.
    """
    if not business_id:
        raise HTTPException(status_code=400, detail="business_id is required")

    # ── Run the LangGraph agent ──────────────────────────────────────────────
    prompt = (
        f"Please verify the business with ID: {business_id}. "
        "Start by calling fetch_details with this business_id, then follow the "
        "complete verification workflow."
    )
    result = ask_llm(prompt)

    answer: str = result.get("answer", "")
    summary_list: list = result.get("summary", [])

    # Serialise the summary list to a JSON string for storage.
    summary_json: str = json.dumps(summary_list, ensure_ascii=False)

    # ── Persist results in Go backend ────────────────────────────────────────
    try:
        headers = {"Content-Type": "application/json"}
        if AI_SERVICE_TOKEN:
            headers["Authorization"] = f"Bearer {AI_SERVICE_TOKEN}"

        save_resp = httpx.post(
            f"{BACKEND_URL}/ai/summary",
            json={
                "business_id": business_id,
                "answer":      answer,
                "summary":     summary_json,
            },
            headers=headers,
            timeout=15,
        )
        save_resp.raise_for_status()
    except Exception as exc:
        # Non-fatal: return the AI result even if saving fails.
        return {
            "business_id": business_id,
            "answer":      answer,
            "summary":     summary_list,
            "save_error":  str(exc),
        }

    return {
        "business_id": business_id,
        "answer":      answer,
        "summary":     summary_list,
    }
