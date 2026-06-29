FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# Copy everything in ai_services into /app
COPY . .

# Run uvicorn pointing to the app directory module
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]