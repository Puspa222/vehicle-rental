from langchain.tools import tool
from rapidfuzz import fuzz


@tool
def compare_detail(source1: str, source2: str) -> dict:
    """Compares two individual text fields using fuzzy matching (e.g., company names or addresses).

    Args:
        source1 (str): First field value (e.g., user-submitted company name).
        source2 (str): Second field value (e.g., official company name).

    Returns:
        dict: {
            "similarity_score": float (0-100),
            "comparison_result": str ("Exact Match" | "High Similarity" | "Moderate Similarity" | "Low Similarity" | "No Match")
        }
    """
    if not source1 or not source2:
        return {
            "similarity_score": 0.0,
            "comparison_result": "No Match",
        }

    score = fuzz.token_sort_ratio(
        str(source1).strip().lower(),
        str(source2).strip().lower(),
    )

    if score >= 95:
        result = "Exact Match"
    elif score >= 80:
        result = "High Similarity"
    elif score >= 60:
        result = "Moderate Similarity"
    elif score >= 40:
        result = "Low Similarity"
    else:
        result = "No Match"

    return {
        "similarity_score": float(score),
        "comparison_result": result,
    }
