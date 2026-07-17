import os
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
MODEL_NAME = os.getenv("LLM_MODEL", "llama-3.3-70b-versatile")  # check console.groq.com for current model names

if not GROQ_API_KEY:
    raise ValueError("Missing GROQ_API_KEY environment variable")

llm = ChatOpenAI(
    model=MODEL_NAME,
    api_key=GROQ_API_KEY,
    base_url="https://api.groq.com/openai/v1",
    temperature=0,
)