import { NextResponse } from 'next/server';

const OPENAPI_SPEC = {
  openapi: '3.0.3',
  info: {
    title: 'GCE Fleet Management System (IFMS) API',
    version: '1.0.0',
    description:
      'REST API for live GPS telemetry, vehicles, completed trips, and movement orders. Authenticate using a Clerk session or the x-api-key header (dev default: gce-demo-api-key).',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Local Dev Server' }],
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key',
        description: 'API key for external apps & GPS trackers (dev: gce-demo-api-key)',
      },
    },
  },
  security: [{ ApiKeyAuth: [] }],
  paths: {
    '/api/vehicles': {
      get: {
        tags: ['Vehicles'],
        summary: 'List all fleet vehicles',
        parameters: [
          {
            name: 'status',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['moving', 'idle', 'alert'] },
            description: 'Optional status filter',
          },
        ],
        responses: {
          200: { description: 'Vehicles list returned successfully' },
          400: { description: 'Invalid status query parameter' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/vehicles/{id}/telemetry': {
      post: {
        tags: ['Vehicles'],
        summary: 'Push live GPS telemetry for a vehicle',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', example: 1 },
            description: 'Vehicle ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['lat', 'lng', 'speed', 'fuel'],
                properties: {
                  lat: { type: 'number', example: 31.9631 },
                  lng: { type: 'number', example: 35.9303 },
                  speed: { type: 'number', example: 85 },
                  fuel: { type: 'number', example: 72 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Telemetry updated and alerts evaluated' },
          400: { description: 'Invalid vehicle ID or out-of-range telemetry values' },
          401: { description: 'Unauthorized' },
          404: { description: 'Vehicle not found' },
        },
      },
    },
    '/api/trips': {
      get: {
        tags: ['Trips'],
        summary: 'List completed trips',
        parameters: [
          {
            name: 'driverId',
            in: 'query',
            required: false,
            schema: { type: 'integer', example: 10 },
            description: 'Filter completed trips by driver ID',
          },
          {
            name: 'limit',
            in: 'query',
            required: false,
            schema: { type: 'integer', example: 5 },
            description: 'Maximum number of trips to return',
          },
        ],
        responses: {
          200: { description: 'Completed trips returned successfully' },
          400: { description: 'Invalid driverId or limit parameter' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/trips/{id}/trail': {
      get: {
        tags: ['Trips'],
        summary: 'Fetch saved GPS route trail for a completed trip',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', example: 35 },
            description: 'Completed Trip ID',
          },
        ],
        responses: {
          200: { description: 'Trip GPS trail points returned in chronological order' },
          400: { description: 'Invalid trip ID' },
          401: { description: 'Unauthorized (requires API key, admin/manager, or trip owner)' },
          404: { description: 'Trip not found' },
        },
      },
    },
    '/api/orders': {
      get: {
        tags: ['Movement Orders'],
        summary: 'List movement orders',
        parameters: [
          {
            name: 'status',
            in: 'query',
            required: false,
            schema: {
              type: 'string',
              enum: ['pending', 'approved', 'in_progress', 'completed', 'rejected'],
            },
            description: 'Optional order status filter',
          },
        ],
        responses: {
          200: { description: 'Movement orders returned successfully' },
          400: { description: 'Invalid status parameter' },
          401: { description: 'Unauthorized' },
        },

      },
      post: {
        tags: ['Movement Orders'],
        summary: 'Create a new trip request',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['vehicleId', 'driverId', 'destination', 'purpose'],
                properties: {
                  vehicleId: { type: 'integer', example: 1 },
                  driverId: { type: 'integer', example: 10 },
                  destination: { type: 'string', example: 'Queen Alia Airport' },
                  purpose: { type: 'string', example: 'Equipment delivery' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Trip request created (status: pending)' },
          400: { description: 'Missing or invalid fields' },
          401: { description: 'Unauthorized' },
          409: { description: 'Driver already has an active trip or vehicle is busy' },
        },
      },
    },
    '/api/orders/{id}': {
      delete: {
        tags: ['Movement Orders'],
        summary: 'Delete a pending movement order',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', example: 32 },
            description: 'Pending Order ID to delete',
          },
        ],
        responses: {
          200: { description: 'Pending order deleted and vehicle released' },
          400: { description: 'Invalid order ID' },
          401: { description: 'Unauthorized' },
          404: { description: 'Order not found' },
          409: { description: 'Order is not pending and cannot be deleted' },
        },
      },
    },
  },
};

export async function GET() {
  return NextResponse.json(OPENAPI_SPEC);
}
