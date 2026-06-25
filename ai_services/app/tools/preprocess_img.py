import cv2
import numpy as np

def preprocess_nepal_pan(image_path, output_path="cleaned_pan.png"):
    """
    Preprocesses an image of a Nepali PAN card for better text extraction.
    Args:
        image_path: The path to the image file
        output_path: The path to save the preprocessed image
    Returns:
        The preprocessed image or None if the image could not be loaded
    """
    img = cv2.imread(image_path)
    if img is None:
        print(f"Error: Could not load image from {image_path}")
        return None
    b, g, r = cv2.split(img)
    yellow_removed = cv2.max(r, g)
    filtered = cv2.bilateralFilter(yellow_removed, d=9, sigmaColor=65, sigmaSpace=65)
    clean_binary = cv2.adaptiveThreshold(
        filtered, 
        255, 
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
        cv2.THRESH_BINARY, 
        blockSize=31, 
        C=12           
    )
    kernel = np.ones((1, 1), np.uint8)
    final_image = cv2.morphologyEx(clean_binary, cv2.MORPH_CLOSE, kernel)

    cv2.imwrite(output_path, final_image)
    return final_image