import json
from langchain.tools import tool
from app.llm.llm import llm


_extraction_prompt = """You are a document parsing assistant specializing in Nepali PAN (Permanent Account Number) certificates.

Given the raw OCR text below (which may contain both English and Devanagari script), extract the following fields:

- company_name      : The registered name of the company or firm
- pan_number        : The 9-digit PAN number
- company_address   : The registered address of the company
- tax_office        : The name of the tax office that issued the PAN
- registration_number : The company registration number (if present)

Rules:
1. Return ONLY a valid JSON object with exactly these five keys.
2. If a field cannot be found, set its value to null.
3. Do NOT include any explanation, markdown fences, or extra text — just the raw JSON object.
4. Preserve the original script (English or Nepali) found in the document.

OCR Text:
\"\"\"
{ocr_text}
\"\"\"

JSON output:"""


@tool
def extract_pan_fields(ocr_text: str) -> dict:
    """Uses the LLM to extract structured company information from raw OCR text of a PAN certificate.

    Args:
        ocr_text (str): Raw text extracted from the PAN certificate image.

    Returns:
        dict: {
            "company_name": str | null,
            "pan_number": str | null,
            "company_address": str | null,
            "tax_office": str | null,
            "registration_number": str | null
        }
    """
    empty = {
        "company_name": None,
        "pan_number": None,
        "company_address": None,
        "tax_office": None,
        "registration_number": None,
    }

    if not ocr_text or not ocr_text.strip():
        return empty

    prompt = _extraction_prompt.format(ocr_text=ocr_text.strip())

    try:
        response = llm.invoke(prompt)
        raw = response.content.strip()

        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
            raw = raw.strip()

        parsed = json.loads(raw)

        return {key: parsed.get(key) for key in empty}

    except json.JSONDecodeError as e:
        return {**empty, "error": f"LLM returned invalid JSON: {e}"}
    except Exception as e:
        return {**empty, "error": f"LLM extraction failed: {str(e)}"}