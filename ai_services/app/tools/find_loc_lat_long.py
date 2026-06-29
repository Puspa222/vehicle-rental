from langchain.tools import tool
from geopy.geocoders import Nominatim


@tool
def find_loc_lat_long(loc: str) -> dict:
    """
    Converts a location name or address into latitude and longitude using OpenStreetMap (Nominatim).

    Args:
        loc (str): Place name or address string.

    Returns:
        dict: {"latitude": float, "longitude": float}
              or {"error": str} if the location cannot be geocoded.
    """
    geolocator = Nominatim(user_agent="vehicle_rental")
    location = geolocator.geocode(loc)
    if location is None:
        return {"error": f"Location not found: '{loc}'"}
    return {
        "latitude": location.latitude,
        "longitude": location.longitude,
    }