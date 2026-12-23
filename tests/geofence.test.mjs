import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AMMAN_GEOFENCE,
  calculateDistanceKm,
  getDistanceFromAmmanKm,
  isOutsideGeofence,
} from '../lib/geofence.js';

describe('Amman Geofence & Haversine Distance Calculations', () => {
  it('returns 0 km for identical GPS coordinates', () => {
    const distanceKm = calculateDistanceKm(
      AMMAN_GEOFENCE.lat,
      AMMAN_GEOFENCE.lng,
      AMMAN_GEOFENCE.lat,
      AMMAN_GEOFENCE.lng
    );
    assert.equal(distanceKm, 0);
  });

  it('keeps Downtown Amman and Abdoun inside the 15 km geofence', () => {
    assert.equal(isOutsideGeofence(AMMAN_GEOFENCE.lat, AMMAN_GEOFENCE.lng), false);
    assert.equal(isOutsideGeofence(31.9496, 35.8878), false);
  });

  it('flags Zarqa and Queen Alia Airport as outside the 15 km Amman geofence', () => {
    const zarqaDistanceKm = getDistanceFromAmmanKm(32.0728, 36.088);
    assert.ok(zarqaDistanceKm > AMMAN_GEOFENCE.radiusKm);
    assert.equal(isOutsideGeofence(32.0728, 36.088), true);

    const airportDistanceKm = getDistanceFromAmmanKm(31.7226, 35.9932);
    assert.ok(airportDistanceKm > AMMAN_GEOFENCE.radiusKm);
    assert.equal(isOutsideGeofence(31.7226, 35.9932), true);
  });

  it('calculates Amman-to-Zarqa distance accurately around 20-23 km', () => {
    const distanceKm = calculateDistanceKm(31.9539, 35.9106, 32.0728, 36.088);
    assert.ok(
      distanceKm >= 20 && distanceKm <= 23,
      `Expected 20-23 km, received ${distanceKm.toFixed(2)} km`
    );
  });
});
