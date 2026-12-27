'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap , Polyline } from 'react-leaflet';
import { AMMAN_GEOFENCE } from '@/lib/geofence';
import L from 'leaflet';

const STATUS_COLORS = {
  moving: '#16a34a',
  idle: '#eab308',
  alert: '#dc2626',
};

const VEHICLE_ICONS = {
  Truck: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`,
  Van: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h2m14 0h2v-4l-3-5H5a2 2 0 0 0-2 2v7Z"/><path d="M9 17h6"/><path d="M14 8v5h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`,
  Pickup: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13h7l2-4h5l3 4h3v4h-2"/><path d="M5 17H3a1 1 0 0 1-1-1v-3"/><path d="M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`,
  Sedan: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`,
};

const VEHICLE_SHAPES = {
  Truck:  '<rect x="3" y="3" width="38" height="38" rx="9"/>',
  Van:    '<polygon points="22,2 40,12 40,32 22,42 4,32 4,12"/>',
  Pickup: '<polygon points="14,3 30,3 41,14 41,30 30,41 14,41 3,30 3,14"/>',
  Sedan:  '<circle cx="22" cy="22" r="19"/>',
};

function createIcon(vehicleType, status, isHighlighted) {
  const color = STATUS_COLORS[status] ?? STATUS_COLORS.moving;
  const shape = VEHICLE_SHAPES[vehicleType] ?? VEHICLE_SHAPES.Sedan;
  const iconSvg = VEHICLE_ICONS[vehicleType] ?? VEHICLE_ICONS.Sedan;

  return L.divIcon({
    className: '',
    iconSize: [44, 54],
    iconAnchor: [22, 52],
    popupAnchor: [0, -50],
    html: `
      <div class="vm ${status} ${isHighlighted ? 'selected' : ''}">
        <svg width="44" height="54" viewBox="0 0 44 54" aria-hidden="true">
          <g fill="${color}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round">
            ${shape}
            <path d="M15 40.5 L22 52 L29 40.5 Z" stroke="none"/>
            <path d="M15 40.5 L22 52 L29 40.5" fill="none"/>
          </g>
        </svg>
        <span class="vm-icon">${iconSvg}</span>
      </div>`,
  });
}

function MapController({ vehicle, flyTrigger }) {
  const map = useMap();

  useEffect(() => {
    if (vehicle && flyTrigger > 0) {
      map.flyTo([vehicle.lat, vehicle.lng], 15, { duration: 0.8 });
    }
  }, [flyTrigger]);

  return null;
}

export default function FleetMap({
  vehicles,
  selectedVehicleId = null,
  hoveredVehicleId = null,
  flyTrigger = 0,
  onSelectVehicle,
  onHoverVehicle,
}) {
  const markerRefs = useRef({});
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);

  useEffect(() => {
    if (selectedVehicleId && flyTrigger > 0) {
      const marker = markerRefs.current[selectedVehicleId];
      if (marker) {
        marker.openPopup();
      }
    }
  }, [selectedVehicleId, flyTrigger]);

  return (
    <MapContainer
      center={[31.9539, 35.9106]}
      zoom={11}
      minZoom={2}
      maxBounds={[[-85, -180], [85, 180]]}
      maxBoundsViscosity={1.0}
      className="h-[480px] w-full overflow-hidden rounded-xl"
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        noWrap={true}
      />

      <MapController vehicle={selectedVehicle} flyTrigger={flyTrigger} />

        <Circle
        center={[AMMAN_GEOFENCE.lat, AMMAN_GEOFENCE.lng]}
        radius={AMMAN_GEOFENCE.radiusKm * 1000}
        pathOptions={{
          color: '#7c3aed',
          fillColor: '#7c3aed',
          fillOpacity: 0.06,
          dashArray: '8 6',
          weight: 2,
        }}
      />

      {vehicles.map((vehicle) => {
        if (!vehicle.routePoints || vehicle.routePoints.length < 2) {
          return null;
        }
        const isHighlighted =
          vehicle.id === selectedVehicleId || vehicle.id === hoveredVehicleId;

        return (
          <Polyline
            key={`trail-${vehicle.id}`}
            positions={vehicle.routePoints}
            pathOptions={{
              color: isHighlighted ? '#a855f7' : '#7c3aed',
              weight: isHighlighted ? 5 : 3,
              opacity: isHighlighted ? 0.95 : 0.7,
            }}
          />
        );
      })}

      {vehicles.map((vehicle) => {
        const isHighlighted =
          vehicle.id === selectedVehicleId || vehicle.id === hoveredVehicleId;

        return (
          <Marker
            key={vehicle.id}
            position={[vehicle.lat, vehicle.lng]}
            icon={createIcon(vehicle.type, vehicle.status, isHighlighted)}
            zIndexOffset={isHighlighted || vehicle.status === 'alert' ? 1000 : 0}
            ref={(el) => {
              if (el) {
                markerRefs.current[vehicle.id] = el;
              }
            }}
            eventHandlers={{
              click: () => onSelectVehicle?.(vehicle.id),
              mouseover: () => onHoverVehicle?.(vehicle.id),
              mouseout: () => onHoverVehicle?.(null),
            }}
          >
            <Popup>
              <strong>{vehicle.driver_name}</strong> · {vehicle.plate}
              <br />
              {vehicle.type} · {vehicle.speed} km/h · Fuel {vehicle.fuel}%
              <br />
              Status: {vehicle.status}
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
