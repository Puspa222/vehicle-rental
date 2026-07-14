import os
import httpx
from langchain.tools import tool

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")


@tool
def fetch_details(business_id: str) -> dict:
    """Retrieves ALL details needed for AI verification from the Go backend.

    Fetches both the business_details record (business name, PAN number,
    registration number, address, business photo) AND the linked owner's
    personal info (first/last name, address, citizenship images, contact).

    Args:
        business_id (str): The unique ID of the business_details record.

    Returns:
        dict with all verification-relevant fields:
        {
            "business_id": str,
            "business_name": str,
            "pan_number": str,
            "registration_number": str,
            "kyc_status": str,
            "business_photo": str,          # URL of the business photo
            "address": {                     # nested address block
                "province": str,
                "district": str,
                "local_body": str,
                "ward_no": str,
                "tole": str,
                "latitude": float,
                "longitude": float,
            },
            "owner_first_name": str,
            "owner_last_name": str,
            "owner_address": str,           # owner's personal address (text)
            "citizenship_front": str,        # URL
            "citizenship_back": str,         # URL
            "contact_number1": str,
        }
    """
    try:
        # ── 1. Business details (includes nested address) ──────────────────────
        biz_url = f"{BACKEND_URL}/business-details/{business_id}"
        biz_resp = httpx.get(biz_url, timeout=15)
        biz_resp.raise_for_status()
        biz_data = biz_resp.json().get("body", {})

        owner_id = biz_data.get("owner_id", "")

        # ── 2. Owner personal details ──────────────────────────────────────────
        owner_data = {}
        if owner_id:
            owner_url = f"{BACKEND_URL}/business-owners/details/{owner_id}"
            owner_resp = httpx.get(owner_url, timeout=15)
            if owner_resp.status_code == 200:
                owner_data = owner_resp.json().get("body", {})

        # ── 3. Merge into a single verification payload ────────────────────────
        address_block = biz_data.get("address") or {}

        return {
            "business_id":         business_id,
            "business_name":       biz_data.get("business_name", ""),
            "pan_number":          biz_data.get("pan_number", ""),
            "registration_number": biz_data.get("registration_number", ""),
            "kyc_status":          biz_data.get("kyc_status", ""),
            "business_photo":      biz_data.get("business_photo", ""),
            "address": {
                "province":   address_block.get("province", ""),
                "district":   address_block.get("district", ""),
                "local_body": address_block.get("local_body", ""),
                "ward_no":    address_block.get("ward_no", ""),
                "tole":       address_block.get("tole", ""),
                "latitude":   address_block.get("latitude", 0.0),
                "longitude":  address_block.get("longitude", 0.0),
            },
            "owner_first_name":  owner_data.get("first_name", ""),
            "owner_last_name":   owner_data.get("last_name", ""),
            "owner_address":     owner_data.get("address", ""),
            "citizenship_front": owner_data.get("citizenship_front", ""),
            "citizenship_back":  owner_data.get("citizenship_back", ""),
            "contact_number1":   owner_data.get("contact_number1", ""),
        }

    except Exception as exc:
        return {"error": f"Failed to fetch details: {exc}"}