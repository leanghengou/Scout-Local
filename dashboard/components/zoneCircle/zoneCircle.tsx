'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Circle, Marker, Rectangle, useMapEvents } from 'react-leaflet';
import L, { type LatLng, type Map as LeafletMap } from 'leaflet';
import type { MapTool } from './useMapTool';
import type { Zone } from './useZone';
import ZoneSquare from './ZoneSquare';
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
  measure,
  offsets,
} from './zoneGeometry';

// Ends a drawing. The new zone is kept, so Escape can no longer cancel it.
function endDrawing(
  map: LeafletMap,
  setDrawing: (drawing: boolean) => void,
  previous: { current: { center: LatLng | null; radius: number } | null },
  onDrawn?: () => void,
) {
  map.dragging.enable();
  setDrawing(false);
  previous.current = null;
  onDrawn?.();
}

// tool: 'zone' lets the user draw a new zone; 'move' only lets them use the existing one.
// onDrawn runs after a drawing is finished (mouseup), so the parent can switch back to move.
// Draws the circle here and hands squares to ZoneSquare.
export default function ZoneCircle({
  zone,
  tool = 'zone',
  onDrawn,
}: {
  zone: Zone;
  tool?: MapTool;
  onDrawn?: () => void;
}) {
  const { center, setCenter, radius, setRadius, shape } = zone;
  const [drawing, setDrawing] = useState(false);
  // The zone as it was before the current drawing, so Escape can cancel back to it.
  const previous = useRef<{ center: LatLng | null; radius: number } | null>(null);

  const map = useMapEvents({
    mousedown(e) {
      if (tool !== 'zone') return;
      logZone('draw started', shape, e.latlng, 0);
      previous.current = { center, radius };
      map.dragging.disable();
      setCenter(e.latlng);
      setRadius(0);
      setDrawing(true);
    },
    mousemove(e) {
      if (!drawing || !center) return;
      // No button held: the release was missed, so finish the drawing instead of following the pointer.
      if (e.originalEvent.buttons === 0) {
        logZone('drawn', shape, center, radius);
        return endDrawing(map, setDrawing, previous, onDrawn);
      }
      setRadius(Math.min(maxRadius(shape), measure(shape, center, e.latlng, map)));
    },
    mouseup() {
      if (drawing) endDrawing(map, setDrawing, previous, onDrawn);
    },
  });

  // A release anywhere on the page ends the drawing, not only one over the map.
  // This runs before the map's own mouseup, so the "drawn" log is written here, once.
  useEffect(() => {
    if (!drawing) return;
    const release = () => {
      logZone('drawn', shape, center, radius);
      endDrawing(map, setDrawing, previous, onDrawn);
    };
    window.addEventListener('mouseup', release, true);
    return () => window.removeEventListener('mouseup', release, true);
  }, [drawing, map, onDrawn, shape, center, radius]);

  // Escape: while drawing, cancel back to the zone from before; otherwise remove the zone.
  // Capture phase: Leaflet stops Escape when a popup is open (it closes the popup), so a
  // bubbling listener on window never sees the key.
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      map.dragging.enable();
      if (drawing && previous.current) {
        logZone('cancelled (Escape): back to the zone before', shape, previous.current.center, previous.current.radius);
        setCenter(previous.current.center);
        setRadius(previous.current.radius);
      } else {
        if (center) logZone('cleared (Escape / Cancel)', shape, center, radius);
        setCenter(null);
        setRadius(0);
      }
      previous.current = null;
      setDrawing(false);
    }
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [map, drawing, setCenter, setRadius, shape, center, radius]);

  // Crosshair while drawing a zone; the default cursor otherwise.
  useEffect(() => {
    const container = map.getContainer();
    container.style.cursor = tool === 'zone' ? 'crosshair' : '';
    return () => {
      container.style.cursor = '';
    };
  }, [map, tool]);

  // Grid tiles inside the circle, plus the bounding box and the edge handle.
  const geometry = useMemo(() => {
    if (!center || radius === 0) return null;
    const { dLat, dLng } = offsets(center, radius);
    const south = center.lat - dLat;
    const west = center.lng - dLng;
    const stepLat = (2 * dLat) / GRID;
    const stepLng = (2 * dLng) / GRID;

    const tiles: Bounds[] = [];
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const lowLat = south + r * stepLat;
        const lowLng = west + c * stepLng;
        const mid = L.latLng(lowLat + stepLat / 2, lowLng + stepLng / 2);
        if (map.distance(center, mid) <= radius) {
          tiles.push([
            [lowLat, lowLng],
            [lowLat + stepLat, lowLng + stepLng],
          ]);
        }
      }
    }

    return {
      box: [
        [south, west],
        [center.lat + dLat, center.lng + dLng],
      ] as Bounds,
      edge: L.latLng(center.lat, center.lng + dLng),
      tiles,
    };
  }, [center, radius, map]);

  if (!center) return null;
  if (shape === 'square') return <ZoneSquare zone={zone} tool={tool} drawing={drawing} />;

  return (
    <>
      {/* grid, just for looks */}
      {geometry?.tiles.map((b, i) => (
        <Rectangle
          key={i}
          bounds={b}
          interactive={false}
          pathOptions={{ color: TEAL, weight: 1, opacity: 0.5, fillOpacity: 0.06 }}
        />
      ))}

      <Circle
        center={center}
        radius={radius}
        pathOptions={{ color: TEAL, weight: 2, dashArray: '6 6', fillOpacity: 0.08 }}
        eventHandlers={{
          mousedown: (e) => {
            // In zone mode the click goes through to the map, so it starts a new circle.
            if (drawing || tool === 'zone') return;
            // In move mode the circle stays put: stop the press so the map doesn't pan either.
            L.DomEvent.stopPropagation(e);
          },
        }}
      />

      {!drawing && geometry && (
        <>
          <Rectangle
            bounds={geometry.box}
            interactive={false}
            pathOptions={{ color: TEAL, weight: 1, dashArray: '4 4', fill: false }}
          />
          {/* Centre handle: drag to move. Safe to drag, because its position is exactly where it is dragged. */}
          <Marker
            position={center}
            icon={CENTRE_HANDLE}
            draggable
            eventHandlers={{
              drag: (e) => setCenter((e.target as L.Marker).getLatLng()),
              dragend: (e) => logZone('moved', 'circle', (e.target as L.Marker).getLatLng(), radius),
            }}
          />
          {/* Side handle, not draggable: a draggable marker follows the pointer while React snaps it back
              to the edge, which made it flicker. Press and drag sideways to resize instead. */}
          <Marker
            position={geometry.edge}
            icon={EDGE_HANDLE}
            eventHandlers={{
              mousedown: (e) =>
                beginHorizontalResize(e, map, radius, maxRadius('circle'), setRadius, (r) =>
                  logZone('resized', 'circle', center, r),
                ),
            }}
          />
          <Marker position={geometry.edge} icon={lengthLabel(lengthKm('circle', radius))} interactive={false} />
        </>
      )}
    </>
  );
}
