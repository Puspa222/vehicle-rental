import cv2
import numpy as np


def smart_crop(img_bgr: np.ndarray) -> np.ndarray:
    """
    Crop out useless regions from Nepal PAN card:
      - Top header  (title, logo, govt stamp, photo)
      - Bottom junk (signatures + अतिरिक्त कारोबार table + obligations)
    Keeps only the main data fields.
    """
    H, W = img_bgr.shape[:2]
    region_a = img_bgr[int(0.18 * H) : int(0.68 * H), :]
    return region_a

def remove_watermark_fft(gray: np.ndarray) -> np.ndarray:
    """
    FFT Gaussian Notch Filter.
    The repeating watermark creates periodic peaks in frequency space
    along the vertical-frequency axis. We suppress those peaks softly
    (85% suppression) while keeping all real text frequencies intact.
    """
    H, W     = gray.shape
    cy, cx   = H // 2, W // 2
    fft      = np.fft.fft2(gray.astype(np.float32))
    fft_s    = np.fft.fftshift(fft)

    y_c = np.arange(H) - cy
    x_c = np.arange(W) - cx
    XX, YY = np.meshgrid(x_c, y_c)

    x_suppress     = np.exp(-XX**2 / (2 * 5**2))
    y_exclude_dc   = 1 - np.exp(-YY**2 / (2 * 30**2))
    y_exclude_high = 1 - np.exp(-YY**2 / (2 * 150**2))
    y_band         = 1 - (y_exclude_dc * (1 - y_exclude_high))
    mask           = 1.0 - (x_suppress * (1 - y_band) * 0.85)

    result = np.abs(np.fft.ifft2(np.fft.ifftshift(fft_s * mask)))
    return np.clip(result, 0, 255).astype(np.uint8)


def binarize(gray: np.ndarray) -> np.ndarray:
    """Divide normalization + Otsu threshold → clean black/white."""
    bg      = cv2.GaussianBlur(gray.astype(np.float32), (0, 0), 20)
    divided = np.clip(gray.astype(np.float32) / (bg + 1.0) * 200,
                      0, 255).astype(np.uint8)
    _, binary = cv2.threshold(divided, 0, 255,
                               cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    return binary


def preprocess(gray: np.ndarray, upscale: int = 2) -> np.ndarray:
    """Full pipeline: FFT notch → binarize → upscale."""
    cleaned = remove_watermark_fft(gray)
    binary  = binarize(cleaned)
    h, w    = binary.shape
    return cv2.resize(binary, (w * upscale, h * upscale),
                      interpolation=cv2.INTER_CUBIC)