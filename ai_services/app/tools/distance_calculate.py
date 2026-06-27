from math import sin,cos,sqrt,atan2,radians
@tool
def distance_calculate(lat1:int,lon1:int,lat2:int,lon2:int)->int:
    """Calculates the distance between two points using the Haversine formula.

    Args:
        lat1 (int): Latitude of the first point
        lon1 (int): Longitude of the first point
        lat2 (int): Latitude of the second point
        lon2 (int): Longitude of the second point

    Returns:
        int: Distance between the two points in kilometers
    """
    R = 6371.0
    lat1 = radians(lat1)
    lon1 = radians(lon1)
    lat2 = radians(lat2)
    lon2 = radians(lon2)
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = (sin(dlat / 2) ** 2+ cos(lat1)* cos(lat2)* sin(dlon / 2) ** 2)
    c = 2 * atan2(sqrt(a),sqrt(1 - a))
    distance=R*c
    return distance
    