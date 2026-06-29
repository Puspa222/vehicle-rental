import numpy as np
import easyocr


def run_easyocr(preprocessed_bgr: np.ndarray) -> tuple[str, float]:
    """
    EasyOCR with Hindi (hi) + English (en).
    Hindi model covers Devanagari script — works for Nepali.
    Models auto-download on first run (~200MB, cached after that).

    Returns:
        tuple[str, float]: (extracted_text, average_confidence_score)
    """
    try:
        reader = easyocr.Reader(['hi', 'en'], gpu=False, verbose=False)
        results = reader.readtext(preprocessed_bgr, detail=1, paragraph=False)
        lines = [text for (_, text, conf) in results if conf >= 0.35]
        confidences = [conf for (_, _, conf) in results if conf >= 0.35]
        avg_conf = sum(confidences) / len(confidences) if confidences else 0.0
        return "\n".join(lines), avg_conf
    except ImportError:
        return "[EasyOCR not installed: pip install easyocr]", 0.0
    except Exception as e:
        return str(e), 0.0