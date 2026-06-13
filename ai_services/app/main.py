from fastapi import FastAPI 
from app.llm.models import ask_llm

app=FastAPI(
    title="Vendor Verification Service",
    description="AI Service for Vendor Verification",
    version="1.0.0"
    )

@app.get("/")
def home():
    return ask_llm("What is the capital of Nepal?")
