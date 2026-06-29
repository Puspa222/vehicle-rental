from fastapi import FastAPI
from app.llm.models import ask_llm

app = FastAPI(
    title="Vendor Verification Service",
    description="AI Service for Vendor Verification",
    version="1.0.0",
)


@app.get("/")
def home():
    return {"Message": "Server is Healthy"}


@app.get("/ask")
def ai_answer(text: str):
    result = ask_llm(text)
    return {
        "answer":  result["answer"],
        "summary": result["summary"],
    }
