'use client';

import { useMemo } from 'react';
import L from 'leaflet';
import { Marker, Rectangle, useMap } from 'react-leaflet';
import type { MapTool } from './useMapTool';
import type { Zone } from './useZone';
import {
  CENTRE_HANDLE,
  EDGE_HANDLE,
  GRID,
  TEAL,
  type Bounds,
  beginHorizontalResize,
  lengthKm,
  lengthLabel,
  logZone,
  maxRadius,
  squareBounds,
} from './zoneGeometry';

// The square zone: outline, grid, a size label, and the same handles as the circle:
// the centre handle moves it, and the side handle resizes it (press and drag sideways).
// ZoneCircle handles drawing (mouse and Escape) for both shapes and renders this for squares.
export default function ZoneSquare({ zone, tool, drawing }: { zone: Zone; tool: MapTool; drawing: boolean }) {
  const map = useMap();
  const { center, radius, setCenter, setRadius } = zone;

  const tiles = useMemo(() => {
    if (!center || radius === 0) return [];
    const [[south, west], [north, east]] = squareBounds(center, radius);
    const stepLat = (north - south) / GRID;
    const stepLng = (east - west) / GRID;
    const out: Bounds[] = [];
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        out.push([
          [south + r * stepLat, west + c * stepLng],
          [south + (r + 1) * stepLat, west + (c + 1) * stepLng],
        ]);
      }
    }
    return out;
  }, [center, radius]);

  if (!center || radius === 0) return null;

  const bounds = squareBounds(center, radius);
  // Middle of the right-hand side, like the circle's side handle.
  const edge = L.latLng(center.lat, bounds[1][1]);

  return (
    <>
      {/* grid, just for looks */}
      {tiles.map((b, i) => (
        <Rectangle
          key={i}
          bounds={b}
          interactive={false}
          pathOptions={{ color: TEAL, weight: 1, opacity: 0.5, fillOpacity: 0.06 }}
        />
      ))}

      <Rectangle
        bounds={bounds}
        pathOptions={{ color: TEAL, weight: 2, dashArray: '6 6', fillOpacity: 0.08 }}
        eventHandlers={{
          mousedown: (e) => {
            // In zone mode the click goes through to the map, so it starts a new square.
            if (drawing || tool === 'zone') return;
            // In move mode the square stays put: stop the press so the map doesn't pan either.
            L.DomEvent.stopPropagation(e);
          },
        }}
      />

      {!drawing && (
        <>
          {/* Centre handle: drag to move. */}
          <Marker
            position={center}
            icon={CENTRE_HANDLE}
            draggable
            eventHandlers={{
              drag: (e) => setCenter((e.target as L.Marker).getLatLng()),
              dragend: (e) => logZone('moved', 'square', (e.target as L.Marker).getLatLng(), radius),
            }}
          />
          {/* Side handle, not draggable (that made it flicker): press and drag sideways to resize. */}
          <Marker
            position={edge}
            icon={EDGE_HANDLE}
            eventHandlers={{
              mousedown: (e) =>
                beginHorizontalResize(e, map, radius, maxRadius('square'), setRadius, (r) =>
                  logZone('resized', 'square', center, r),
                ),
            }}
          />
          <Marker position={edge} icon={lengthLabel(lengthKm('square', radius))} interactive={false} />
        </>
      )}
    </>
  );
}
