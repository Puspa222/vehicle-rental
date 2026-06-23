from langchain.tools import tool
from geopy.geocoders import Nominatim

@tool
def find_loc_lat_long(loc:str)->dict:
    """
    -Using OSM  we find latitude and Longitude of given location.

    Args:
        loc (str): place name in string format
    """
    geolocator=Nominatim(user_agent="vehicle_rental")
    location=geolocator.geocode(loc)
    if location is None:
        raise Exception(f"Location not found {loc}")
    return {
        "latitude":location.latitude,
        "longitude":location.longitude
    }
    