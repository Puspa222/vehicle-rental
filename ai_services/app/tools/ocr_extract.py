import easyocr
from langchain.tools import tool

@tool
def extract_nepali_text(image_path):
    """
    Extracts Nepali text from an image using EasyOCR.
    
    Args:
        image_path: The path to the image file
    Returns:
        A string containing the extracted Nepali text
    """
    reader = easyocr.Reader(['ne'])
    result = reader.readtext(image_path, detail=0)
    extracted_text = "\n".join(result)
    return extracted_text
