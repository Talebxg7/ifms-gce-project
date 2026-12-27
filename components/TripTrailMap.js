'use client';

import { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Popup,
  Circle,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { AMMAN_GEOFENCE } from '@/lib/geofence';

function createEndpointIcon(label, backgroundColor) {
  return L.divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:${backgroundColor};color:#ffffff;border:2.5px solid #ffffff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-shadow:0 2px 8px rgba(0,0,0,0.45);">${label}</div>`,
  });
}

function FitTrailBounds({ routePoints }) {
  const map = useMap();

  useEffect(() => {
    if (!routePoints || routePoints.length === 0) {
      return;
    }

    if (routePoints.length === 1) {
      map.setView(routePoints[0], 14);
      return;
    }

    const bounds = L.latLngBounds(routePoints);
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    }
  }, [map, routePoints]);

  return null;
}

export default function TripTrailMap({ routePoints, origin, destination }) {
  const startPoint = routePoints[0];
  const endPoint = routePoints[routePoints.length - 1];
  const initialCenter = startPoint || [AMMAN_GEOFENCE.lat, AMMAN_GEOFENCE.lng];

  return (
    <MapContainer
      center={initialCenter}
      zoom={12}
      minZoom={2}
      maxBounds={[[-85, -180], [85, 180]]}
      maxBoundsViscosity={1.0}
      className="h-[320px] w-full overflow-hidden rounded-xl border border-white/15"
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        noWrap={true}
      />

      <FitTrailBounds routePoints={routePoints} />

      <Circle
        center={[AMMAN_GEOFENCE.lat, AMMAN_GEOFENCE.lng]}
        radius={AMMAN_GEOFENCE.radiusKm * 1000}
        pathOptions={{
          color: '#7c3aed',
          fillColor: '#7c3aed',
          fillOpacity: 0.05,
          dashArray: '8 6',
          weight: 2,
        }}
      />

      {routePoints.length >= 2 && (
        <Polyline
          positions={routePoints}
          pathOptions={{
            color: '#a855f7',
            weight: 4,
            opacity: 0.95,
          }}
        />
      )}

      {startPoint && (
        <Marker
          position={startPoint}
          icon={createEndpointIcon('S', '#16a34a')}
        >
          <Popup>
            <strong>Trip Start</strong>
            <br />
            {origin || 'Start Point'}
          </Popup>
        </Marker>
      )}

      {routePoints.length >= 2 && endPoint && (
        <Marker
          position={endPoint}
          icon={createEndpointIcon('E', '#dc2626')}
        >
          <Popup>
            <strong>Trip End</strong>
            <br />
            {destination || 'Destination'}
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
