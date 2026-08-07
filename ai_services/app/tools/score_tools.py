from langchain.tools import tool
from app.tools.compare_detail import compare_detail


# Maps compare_detail result labels → normalised field score (rki)
_SIMILARITY_TO_SCORE = {
    "Exact Match":       1.0,
    "High Similarity":   0.8,
    "Moderate Similarity": 0.6,
    "Low Similarity":    0.3,
    "No Match":          0.0,
}

# Supported scoring categories and their human-readable descriptions
SUPPORTED_CATEGORIES = {
    # --- OCR component ---
    "ocr_confidence":                      "OCR extraction confidence for a single field (pass value1 as a float 0-1 string).",
    # --- Registration component ---
    "registration_company_name":           "Extracted company name vs. official OCR registration name.",
    "registration_address":                "Extracted address vs. official OCR registration address.",
    "registration_number":                 "Extracted registration number vs. official registration number.",
    # --- Comparison component ---
    "compare_company_name_user_vs_ocr":    "User-submitted company name vs. OCR-extracted company name.",
    "compare_company_name_user_vs_reg":    "User-submitted company name vs. official registration name.",
    "compare_address_user_vs_ocr":         "User-submitted address vs. OCR-extracted address.",
    "compare_pan_number":                  "User-submitted PAN number vs. OCR-extracted PAN number.",
}


@tool
def score_tools(
    category: str,
    value1: str = "",
    value2: str = "",
) -> dict:
    """Calculates a normalised field-level verification score (0–100) for a given comparison category.

    Scoring rules (from thesis §3.4.2):
        - For text comparison categories  → rki = 1 (exact), 0.5 (partial), 0 (mismatch).
          The compare_detail tool is invoked internally to obtain the result label.
        - For 'ocr_confidence'            → rki is the raw confidence value; pass value1 as a
          string representation of a float in [0, 1] (e.g. "0.87").
          The returned score = rki × 100.

    Supported categories:
        OCR component:
          "ocr_confidence"                   – pass value1 = confidence float string (0-1)
        Registration component:
          "registration_company_name"        – value1=extracted_name,  value2=official_name
          "registration_address"             – value1=extracted_addr,  value2=official_addr
          "registration_number"              – value1=extracted_reg_no, value2=official_reg_no
        Comparison component:
          "compare_company_name_user_vs_ocr" – value1=user_name,       value2=ocr_name
          "compare_company_name_user_vs_reg" – value1=user_name,       value2=reg_name
          "compare_address_user_vs_ocr"      – value1=user_address,    value2=ocr_address
          "compare_pan_number"               – value1=user_pan,        value2=ocr_pan

    Args:
        category (str): One of the supported category strings above.
        value1   (str): Primary field value (or confidence float for ocr_confidence).
        value2   (str): Secondary field value to compare against (not used for ocr_confidence).

    Returns:
        dict: {
            "category": str,
            "score":    float,   # 0–100
            "rki":      float,   # raw result value in [0, 1] before scaling
            "detail":   str      # human-readable explanation
        }
    """

    # ── OCR confidence ──────────────────────────────────────────────────────
    if category == "ocr_confidence":
        try:
            rki = max(0.0, min(1.0, float(value1)))
        except (ValueError, TypeError):
            rki = 0.0
        score = round(rki * 100, 2)
        return {
            "category": category,
            "score":    score,
            "rki":      rki,
            "detail":   f"OCR confidence = {rki:.2f} → score {score}",
        }

    # ── Text comparison categories ───────────────────────────────────────────
    if category in SUPPORTED_CATEGORIES:
        comparison = compare_detail.invoke({"source1": value1, "source2": value2})
        result_label = comparison.get("comparison_result", "No Match")

        # Map label to rki: Exact Match → 1, any Similarity → 0.5, No Match → 0
        if result_label == "Exact Match":
            rki = 1.0
        elif result_label in ("High Similarity", "Moderate Similarity", "Low Similarity"):
            rki = 0.5
        else:
            rki = 0.0

        score = round(rki * 100, 2)
        return {
            "category": category,
            "score":    score,
            "rki":      rki,
            "detail":   f"'{value1}' vs '{value2}' → {result_label} (rki={rki}, score={score})",
        }

    # ── Unknown category ─────────────────────────────────────────────────────
    return {
        "category": category,
        "score":    0.0,
        "rki":      0.0,
        "detail": (
            f"Unknown category '{category}'. "
            f"Supported: {', '.join(SUPPORTED_CATEGORIES.keys())}"
        ),
    }
