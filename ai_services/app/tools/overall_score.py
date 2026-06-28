from langchain.tools import tool


# Weightage per system prompt specification
WEIGHTS = {
    "company_verification_score": 0.30,   # official_company_name vs user_company_name
    "pan_verification_score": 0.20,        # pan_company_name vs user_company_name
    "distance_verification_score": 0.30,   # distance between user & official address
    "name_verification_score": 0.20,       # official vs pan (name + address average)
}

VERIFICATION_THRESHOLDS = {
    "Verified": 75.0,
    "Partially Verified": 50.0,
    "Not Verified": 0.0,
}


@tool
def overall_score(scores: dict) -> dict:
    """Generates the final weighted verification score and verification decision.

    Expected keys in `scores` dict:
        - "company_verification_score"  (float 0-100): official_company_name vs user_company_name
        - "pan_verification_score"      (float 0-100): pan_company_name vs user_company_name
        - "distance_verification_score" (float 0-100): from distance_calculate category
        - "name_verification_score"     (float 0-100): average of
              (official_company_name vs pan_company_name) and
              (official_address vs pan_address)

    Weightage:
        - 30% Company Verification
        - 20% PAN Verification
        - 30% Distance Verification
        - 20% Name Verification

    Args:
        scores (dict): Dictionary containing the four component scores.

    Returns:
        dict: {
            "component_scores": dict,
            "overall_score": float,        # 0-100, rounded to 2 decimal places
            "verification_status": str     # "Verified" | "Partially Verified" | "Not Verified"
        }
    """
    company_score = float(scores.get("company_verification_score", 0))
    pan_score = float(scores.get("pan_verification_score", 0))
    distance_score = float(scores.get("distance_verification_score", 0))
    name_score = float(scores.get("name_verification_score", 0))

    weighted = (
        company_score * WEIGHTS["company_verification_score"]
        + pan_score * WEIGHTS["pan_verification_score"]
        + distance_score * WEIGHTS["distance_verification_score"]
        + name_score * WEIGHTS["name_verification_score"]
    )

    final_score = round(weighted, 2)

    if final_score >= VERIFICATION_THRESHOLDS["Verified"]:
        status = "Verified"
    elif final_score >= VERIFICATION_THRESHOLDS["Partially Verified"]:
        status = "Partially Verified"
    else:
        status = "Not Verified"

    return {
        "component_scores": {
            "company_verification_score": company_score,
            "pan_verification_score": pan_score,
            "distance_verification_score": distance_score,
            "name_verification_score": name_score,
        },
        "overall_score": final_score,
        "verification_status": status,
    }
