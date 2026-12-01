const EARTH_RADIUS_KM = 6371;

const toRad = (degrees) => (degrees * Math.PI) / 180;

/** Distância em km entre dois pontos {lat, lng} (fórmula de Haversine). */
function distanceKm(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

function isWithinRadius(center, point, radiusKm) {
  return distanceKm(center, point) <= radiusKm;
}

module.exports = { distanceKm, isWithinRadius };
