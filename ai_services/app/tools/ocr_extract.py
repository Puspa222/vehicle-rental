
from langchain.tools import tool
import cv2
import numpy as np
import subprocess
import sys
import os
import time
from smartcrop import smart_crop


@tool
def extract_nepali_text(image_path):
    img = cv2.imread(image_path)
    if img is None:
        return "Error: cannot read image"

    H, W    = img.shape[:2]
    stem    = os.path.splitext(os.path.basename(image_path))[0]
    cropped = smart_crop(img)
    cH, cW  = cropped.shape[:2]
    gray      = cv2.cvtColor(cropped, cv2.COLOR_BGR2GRAY)
    pre_gray  = preprocess(gray, upscale=2)
    pre_color = cv2.cvtColor(pre_gray, cv2.COLOR_GRAY2BGR)
    results = {}
    t0 = time.time()
    easy_text,score  = run_easyocr(pre_color)
    results["EasyOCR   (hi + en, Devanagari)"] = (easy_text,score,time.time() - t0)
    return results

