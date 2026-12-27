export const AMMAN_GEOFENCE = {
  name: 'Amman Operations Zone',
  lat: 31.9539,
  lng: 35.9106,
  radiusKm: 15,
};

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

export function calculateDistanceKm(firstLat, firstLng, secondLat, secondLng) {
  const earthRadiusKm = 6371;
  const deltaLat = toRadians(secondLat - firstLat);
  const deltaLng = toRadians(secondLng - firstLng);

  const halfChordSquared =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(toRadians(firstLat)) *
      Math.cos(toRadians(secondLat)) *
      Math.sin(deltaLng / 2) *
      Math.sin(deltaLng / 2);

  const angularDistance =
    2 * Math.atan2(Math.sqrt(halfChordSquared), Math.sqrt(1 - halfChordSquared));

  return earthRadiusKm * angularDistance;
}

export function getDistanceFromAmmanKm(lat, lng) {
  return calculateDistanceKm(
    lat,
    lng,
    AMMAN_GEOFENCE.lat,
    AMMAN_GEOFENCE.lng
  );
}

export function isOutsideGeofence(lat, lng) {
  return getDistanceFromAmmanKm(lat, lng) > AMMAN_GEOFENCE.radiusKm;
}

export function calculateRouteDistanceKm(routePoints) {
  if (!Array.isArray(routePoints) || routePoints.length < 2) {
    return 0;
  }

  let totalKm = 0;
  for (let index = 1; index < routePoints.length; index += 1) {
    const previousPoint = routePoints[index - 1];
    const currentPoint = routePoints[index];
    totalKm += calculateDistanceKm(
      previousPoint.lat,
      previousPoint.lng,
      currentPoint.lat,
      currentPoint.lng
    );
  }

  return totalKm;
}
