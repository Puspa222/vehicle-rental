from math import sin, cos, sqrt, atan2, radians
from langchain.tools import tool


@tool
def distance_calculate(lat1: float, lon1: float, lat2: float, lon2: float) -> dict:
    """Calculates the geographical distance between two coordinates using the Haversine formula
    and returns a human-readable proximity category.

    Args:
        lat1 (float): Latitude of the first point.
        lon1 (float): Longitude of the first point.
        lat2 (float): Latitude of the second point.
        lon2 (float): Longitude of the second point.

    Returns:
        dict: {
            "distance_km": float,
            "category": str  ("Very Close" | "Close" | "Medium" | "Far" | "Very Far")
        }
    """
    R = 6371.0
    rlat1 = radians(lat1)
    rlon1 = radians(lon1)
    rlat2 = radians(lat2)
    rlon2 = radians(lon2)
    dlat = rlat2 - rlat1
    dlon = rlon2 - rlon1
    a = sin(dlat / 2) ** 2 + cos(rlat1) * cos(rlat2) * sin(dlon / 2) ** 2
    c = 2 * atan2(sqrt(a), sqrt(1 - a))
    distance_km = R * c

    if distance_km <= 1:
        category = "Very Close"
    elif distance_km <= 5:
        category = "Close"
    elif distance_km <= 20:
        category = "Medium"
    elif distance_km <= 50:
        category = "Far"
    else:
        category = "Very Far"

    return {
        "distance_km": round(distance_km, 4),
        "category": category,
    }