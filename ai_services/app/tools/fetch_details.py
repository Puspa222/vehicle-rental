import httpx
from langchain.tools import tool


@tool
def fetch_details(business_owner_id: int) -> dict:
    """Retrieves the business owner's submitted information from the backend.

    Args:
        business_owner_id (int): The unique ID of the business owner.

    Returns:
        dict: {
            "business_owner_id": int,
            "company_name": str,
            "cr_number": str,
            "company_address": str,
            "pan_card_image_path": str,
            ...
        }
    """
    url = f"http://localhost:8000/api/business-owner/{business_owner_id}/"
    try:
        response = httpx.get(url, timeout=10)
        response.raise_for_status()
        return response.json()
    except:
        return {"error": "Failed to fetch details"}