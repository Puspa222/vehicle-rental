import easyocr
from langchain.tools import tool

@tool
def extract_nepali_text(image_path):
    reader = easyocr.Reader(['ne'])
    result = reader.readtext(image_path, detail=0)
    extracted_text = "\n".join(result)
    return extracted_text
    