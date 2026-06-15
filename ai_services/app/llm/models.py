import requests

import os

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/chat")

def ask_llm(user_text):
    response = requests.post(
        OLLAMA_URL,
        json={
            "model": "qwen3:8b",
            "messages": [
                {"role": "system", "content": "You are a AI for answering questions."},
                {"role": "user", "content": user_text}
            ],
            "stream": False
        }
    )

    return response.json()["message"]["content"]

