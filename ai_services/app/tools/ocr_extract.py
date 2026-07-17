
from langchain.tools import tool
import cv2
from app.tools.functions.function_ocr import preprocess, smart_crop
from app.tools.functions.easy_ocr import run_easyocr
import numpy as np
import requests

def load_image(img_path):
    """Load an image from either a URL or a local file path."""
    if img_path.startswith("http://") or img_path.startswith("https://"):
        resp = requests.get(img_path, timeout=10)
        resp.raise_for_status()
        img_array = np.frombuffer(resp.content, dtype=np.uint8)
        return cv2.imdecode(img_array, cv2.IMREAD_COLOR)
    else:
        return cv2.imread(img_path)

@tool
def ocr_extract(img_path: str) -> str:
    """Extracts raw text from a PAN certificate image using EasyOCR with Devanagari + English support.

    Args:
        img_path (str): Absolute or relative path to the PAN certificate image file.

    Returns:
        str: Raw extracted text from the image, or an error message string.
    """
    img = load_image(img_path)
    if img is None:
        return f"Error: cannot read image at path '{img_path}'"

    cropped = smart_crop(img)
    gray = cv2.cvtColor(cropped, cv2.COLOR_BGR2GRAY)
    pre_gray = preprocess(gray, upscale=2)
    pre_color = cv2.cvtColor(pre_gray, cv2.COLOR_GRAY2BGR)
    easy_text, score = run_easyocr(pre_color)
    return easy_text if easy_text else "Error: no text could be extracted from the image"