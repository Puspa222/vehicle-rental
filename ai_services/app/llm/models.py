import requests

OLLAMA_URL = "http://host.docker.internal:11434/api/chat"

def ask_llm(user_text):
    response = requests.post(
        OLLAMA_URL,
        json={
            "model": "qwen3:8b",
            "messages": [
                {"role": "system", "content": "You are a AI for answering questions."},
                {"role": "user", "content": user_text}
            ]
        }
    )

    return response.json()["message"]["content"]

