import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';
const API_KEY = process.env.FLEET_API_KEY || 'gce-demo-api-key';

let serverIsReachable = false;

describe('IFMS REST API Endpoints (Live Integration Tests)', () => {
  before(async () => {
    try {
      const response = await fetch(`${BASE_URL}/api/openapi`, {
        signal: AbortSignal.timeout(2000),
      });
      serverIsReachable = response.ok;
    } catch (error) {
      serverIsReachable = false;
    }
  });

  it('GET /api/openapi returns OpenAPI 3.0.3 spec with all documented paths', async (testContext) => {
    if (!serverIsReachable) {
      testContext.skip('Local dev server is not running on http://localhost:3000');
      return;
    }

    const response = await fetch(`${BASE_URL}/api/openapi`);
    assert.equal(response.status, 200);

    const spec = await response.json();
    assert.equal(spec.openapi, '3.0.3');
    assert.ok(spec.paths['/api/vehicles']);
    assert.ok(spec.paths['/api/vehicles/{id}/telemetry']);
    assert.ok(spec.paths['/api/trips']);
    assert.ok(spec.paths['/api/trips/{id}/trail']);
    assert.ok(spec.paths['/api/orders']);
    assert.ok(spec.paths['/api/orders/{id}']);
  });

  it('GET /api/vehicles rejects requests without authentication (401)', async (testContext) => {
    if (!serverIsReachable) {
      testContext.skip('Local dev server is not running on http://localhost:3000');
      return;
    }

    const response = await fetch(`${BASE_URL}/api/vehicles`);
    assert.equal(response.status, 401);
  });

  it('GET /api/vehicles returns fleet list when valid x-api-key is provided (200)', async (testContext) => {
    if (!serverIsReachable) {
      testContext.skip('Local dev server is not running on http://localhost:3000');
      return;
    }

    const response = await fetch(`${BASE_URL}/api/vehicles`, {
      headers: { 'x-api-key': API_KEY },
    });
    assert.equal(response.status, 200);

    const payload = await response.json();
    assert.equal(typeof payload.count, 'number');
    assert.ok(Array.isArray(payload.vehicles));
    assert.equal(payload.count, payload.vehicles.length);
  });

  it('GET /api/vehicles rejects invalid status filter with 400', async (testContext) => {
    if (!serverIsReachable) {
      testContext.skip('Local dev server is not running on http://localhost:3000');
      return;
    }

    const response = await fetch(`${BASE_URL}/api/vehicles?status=flying`, {
      headers: { 'x-api-key': API_KEY },
    });
    assert.equal(response.status, 400);
  });

  it('POST /api/vehicles/1/telemetry rejects impossible speed values (400)', async (testContext) => {
    if (!serverIsReachable) {
      testContext.skip('Local dev server is not running on http://localhost:3000');
      return;
    }

    const response = await fetch(`${BASE_URL}/api/vehicles/1/telemetry`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({
        lat: 31.9539,
        lng: 35.9106,
        speed: 999,
        fuel: 50,
      }),
    });
    assert.equal(response.status, 400);
  });

  it('POST /api/vehicles/999999/telemetry returns 404 for unknown vehicle', async (testContext) => {
    if (!serverIsReachable) {
      testContext.skip('Local dev server is not running on http://localhost:3000');
      return;
    }

    const response = await fetch(`${BASE_URL}/api/vehicles/999999/telemetry`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({
        lat: 31.9539,
        lng: 35.9106,
        speed: 60,
        fuel: 70,
      }),
    });
    assert.equal(response.status, 404);
  });

  it('GET /api/trips?limit=2 respects the limit query parameter (200)', async (testContext) => {
    if (!serverIsReachable) {
      testContext.skip('Local dev server is not running on http://localhost:3000');
      return;
    }

    const response = await fetch(`${BASE_URL}/api/trips?limit=2`, {
      headers: { 'x-api-key': API_KEY },
    });
    assert.equal(response.status, 200);

    const payload = await response.json();
    assert.ok(Array.isArray(payload.trips));
    assert.ok(payload.trips.length <= 2);
  });

  it('GET /api/trips/999999/trail returns 404 for unknown trip', async (testContext) => {
    if (!serverIsReachable) {
      testContext.skip('Local dev server is not running on http://localhost:3000');
      return;
    }

    const response = await fetch(`${BASE_URL}/api/trips/999999/trail`, {
      headers: { 'x-api-key': API_KEY },
    });
    assert.equal(response.status, 404);
  });

  it('GET /api/orders rejects invalid status filter with 400', async (testContext) => {
    if (!serverIsReachable) {
      testContext.skip('Local dev server is not running on http://localhost:3000');
      return;
    }

    const response = await fetch(`${BASE_URL}/api/orders?status=unknown`, {
      headers: { 'x-api-key': API_KEY },
    });
    assert.equal(response.status, 400);
  });
});
