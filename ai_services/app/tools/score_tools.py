from langchain.tools import tool
from app.tools.compare_detail import compare_detail
from app.tools.distance_calculate import distance_calculate


_SIMILARITY_SCORE_MAP = {
    "Exact Match": 100.0,
    "High Similarity": 80.0,
    "Moderate Similarity": 60.0,
    "Low Similarity": 30.0,
    "No Match": 0.0,
}

_DISTANCE_SCORE_MAP = {
    "Very Close": 100.0,
    "Close": 80.0,
    "Medium": 60.0,
    "Far": 30.0,
    "Very Far": 0.0,
}

SUPPORTED_CATEGORIES = [
    "official_company_name_vs_user_company_name",
    "official_address_vs_user_address",
    "distance_verification",
    "user_company_name_vs_pan_company_name",
    "user_address_vs_pan_address",
]


@tool
def score_tools(
    category: str,
    value1: str = "",
    value2: str = "",
    distance_category: str = "",
) -> dict:
    """Calculates a normalised verification score (0-100) for a given comparison category.

    Supported categories:
        - "official_company_name_vs_user_company_name"  → compare_detail(value1, value2)
        - "official_address_vs_user_address"            → compare_detail(value1, value2)
        - "distance_verification"                       → uses distance_category string directly
        - "user_company_name_vs_pan_company_name"       → compare_detail(value1, value2)
        - "user_address_vs_pan_address"                 → compare_detail(value1, value2)

    Args:
        category (str): One of the supported category strings listed above.
        value1 (str): First field value (for text comparison categories).
        value2 (str): Second field value (for text comparison categories).
        distance_category (str): Distance category string returned by distance_calculate
                                 (e.g. "Very Close"). Required only for "distance_verification".

    Returns:
        dict: {
            "category": str,
            "score": float,          # 0-100
            "detail": str            # human-readable explanation
        }
    """
    if category == "distance_verification":
        score = _DISTANCE_SCORE_MAP.get(distance_category, 0.0)
        return {
            "category": category,
            "score": score,
            "detail": f"Distance category '{distance_category}' → score {score}",
        }

    if category in (
        "official_company_name_vs_user_company_name",
        "official_address_vs_user_address",
        "user_company_name_vs_pan_company_name",
        "user_address_vs_pan_address",
    ):
        comparison = compare_detail.invoke({"source1": value1, "source2": value2})
        raw_score = comparison.get("similarity_score", 0.0)
        result_label = comparison.get("comparison_result", "No Match")
        return {
            "category": category,
            "score": round(raw_score, 2),
            "detail": f"'{value1}' vs '{value2}' → {result_label} ({raw_score:.1f}%)",
        }

    return {
        "category": category,
        "score": 0.0,
        "detail": (
            f"Unknown category '{category}'. "
            f"Supported: {', '.join(SUPPORTED_CATEGORIES)}"
        ),
    }
