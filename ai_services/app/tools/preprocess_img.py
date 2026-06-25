import cv2
import numpy as np

def preprocess_nepal_pan(image_path, output_path="cleaned_pan.png"):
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
        C=12           # Constant subtracted from the mean; higher values clear up more noise
    )

    kernel = np.ones((1, 1), np.uint8)
    final_image = cv2.morphologyEx(clean_binary, cv2.MORPH_CLOSE, kernel)

    cv2.imwrite(output_path, final_image)
    print(f"Preprocessing complete! Cleaned image saved to: {output_path}")
    return final_image