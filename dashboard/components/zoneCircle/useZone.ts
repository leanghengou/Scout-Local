'use client';

import { useCallback, useState } from 'react';
import type { LatLng } from 'leaflet';
import { maxRadius, type ZoneShape } from './zoneGeometry';

// The drawn zone: a centre, a radius in metres (half the side for a square), and its shape.
// Shared by the map (ZoneCircle), the top bar (ZoneToolbar) and the side panel (ZonePanel).
export function useZone() {
  const [center, setCenter] = useState<LatLng | null>(null);
  const [radius, setRadius] = useState(0);
  const [shape, setShapeState] = useState<ZoneShape>('circle');

  // Switching shape keeps the zone within the size limit: a circle's 3 km radius would
  // otherwise become a 6 km square.
  const setShape = useCallback((next: ZoneShape) => {
    setShapeState(next);
    setRadius((current) => Math.min(current, maxRadius(next)));
  }, []);

  const clear = useCallback(() => {
    setCenter(null);
    setRadius(0);
  }, []);

  return { center, setCenter, radius, setRadius, shape, setShape, clear };
}

export type Zone = ReturnType<typeof useZone>;
