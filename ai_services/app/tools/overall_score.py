from langchain.tools import tool


# ── Component weights (αk) – configurable ───────────────────────────────────
# Aligns with thesis §3.4.2, Equation (3.2):
#   Stotal = (αocr·Socr + αreg·Sreg + αcmp·Scmp) / (αocr + αreg + αcmp)
COMPONENT_WEIGHTS = {
    "ocr_score": 0.20,          # αocr  – OCR quality score
    "registration_score": 0.40, # αreg  – Company Registration Checker score
    "comparison_score": 0.40,   # αcmp  – Compare Details score
}

# Verification thresholds
VERIFICATION_THRESHOLDS = {
    "Verified":           75.0,
    "Partially Verified": 50.0,
    "Not Verified":        0.0,
}


@tool
def overall_score(scores: dict) -> dict:
    """Generates the final weighted verification score and verification decision.

    Implements thesis §3.4.2, Equations (3.1) and (3.2).

    Each component score (Socr, Sreg, Scmp) should be a pre-computed normalised value
    in [0, 100] obtained by averaging the weighted field scores within that component
    using Equation (3.1):

        Sk = 100 × (Σ wki·rki) / (Σ wki)

    Pass all three component scores here to obtain the final total:

        Stotal = (αocr·Socr + αreg·Sreg + αcmp·Scmp) / (αocr + αreg + αcmp)

    The Fetch Tool is intentionally excluded because it retrieves evidence but does
    not independently validate it (thesis §3.4.2).

    Expected keys in `scores` dict:
        "ocr_score"          (float 0–100): OCR quality / extraction confidence score (Socr).
        "registration_score" (float 0–100): Company Registration Checker score (Sreg).
        "comparison_score"   (float 0–100): Compare Details score (Scmp).

    Component weights:
        αocr = 0.20,  αreg = 0.40,  αcmp = 0.40

    Args:
        scores (dict): Dictionary with the three component scores above.

    Returns:
        dict: {
            "component_scores":    dict,   # echo of inputs with resolved values
            "component_weights":   dict,   # weights used
            "overall_score":       float,  # Stotal, rounded to 2 dp, in [0, 100]
            "verification_status": str     # "Verified" | "Partially Verified" | "Not Verified"
        }
    """
    ocr_score  = max(0.0, min(100.0, float(scores.get("ocr_score", 0))))
    reg_score  = max(0.0, min(100.0, float(scores.get("registration_score", 0))))
    cmp_score  = max(0.0, min(100.0, float(scores.get("comparison_score", 0))))

    alpha_ocr = COMPONENT_WEIGHTS["ocr_score"]
    alpha_reg = COMPONENT_WEIGHTS["registration_score"]
    alpha_cmp = COMPONENT_WEIGHTS["comparison_score"]
    alpha_sum = alpha_ocr + alpha_reg + alpha_cmp  # always 1.0 but kept general

    stotal = (alpha_ocr * ocr_score + alpha_reg * reg_score + alpha_cmp * cmp_score) / alpha_sum
    stotal = round(stotal, 2)

    if stotal >= VERIFICATION_THRESHOLDS["Verified"]:
        status = "Verified"
    elif stotal >= VERIFICATION_THRESHOLDS["Partially Verified"]:
        status = "Partially Verified"
    else:
        status = "Not Verified"

    return {
        "component_scores": {
            "ocr_score":          ocr_score,
            "registration_score": reg_score,
            "comparison_score":   cmp_score,
        },
        "component_weights": COMPONENT_WEIGHTS,
        "overall_score":       stotal,
        "verification_status": status,
    }
