import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AMMAN_GEOFENCE,
  calculateDistanceKm,
  calculateRouteDistanceKm,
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

  it('returns 0 km from calculateRouteDistanceKm for empty or single-point trails', () => {
    assert.equal(calculateRouteDistanceKm([]), 0);
    assert.equal(
      calculateRouteDistanceKm([{ lat: 31.9539, lng: 35.9106 }]),
      0
    );
  });

  it('sums consecutive GPS points in calculateRouteDistanceKm accurately', () => {
    const routePoints = [
      { lat: 31.9539, lng: 35.9106 },
      { lat: 31.9496, lng: 35.8878 },
      { lat: 32.0728, lng: 36.088 },
    ];
    const totalKm = calculateRouteDistanceKm(routePoints);
    assert.ok(
      totalKm >= 24 && totalKm <= 27,
      `Expected 24-27 km total route, received ${totalKm.toFixed(2)} km`
    );
  });
});
