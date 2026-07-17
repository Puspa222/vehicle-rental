from typing import Annotated
import os
import requests
from langchain_core.tools import tool
from langgraph.prebuilt import InjectedState


@tool
def fetch_details(business_id: str, state: Annotated[dict, InjectedState]) -> dict:
    """Fetch business details (name, address, KYC status, etc.) from the backend API using the business ID."""
    token = state.get("access_token", "")
    base_url = os.environ.get("BACKEND_URL", "http://go_api:8080")
    url = f"{base_url}/business-details/{business_id}"
    headers = {
        "Accept": "application/json, application/problem+json",
        "Authorization": f"Bearer {token}",
    }
    response = requests.get(url, headers=headers, timeout=15)
    response.raise_for_status()
    return response.json()