import easyocr



def run_easyocr(preprocessed_bgr: np.ndarray) -> str:
    """
    EasyOCR with Hindi (hi) + English (en).
    Hindi model covers Devanagari script — works for Nepali.
    Models auto-download on first run (~200MB, cached after that).
    """
    try:
        import easyocr
    except ImportError:
        return "[EasyOCR not installed: pip install easyocr]"
    try:
        reader  = easyocr.Reader(['hi', 'en'], gpu=False, verbose=False)
        results = reader.readtext(preprocessed_bgr, detail=1, paragraph=False)
        lines   = [text for (_, text, conf) in results if conf >= 0.35]
        return "\n".join(lines)
    except Exception as e:
        return str(e)
    
        