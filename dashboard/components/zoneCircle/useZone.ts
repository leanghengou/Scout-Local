'use client';

import { useCallback, useState } from 'react';
import type { LatLng } from 'leaflet';
import type { ZoneShape } from './zoneGeometry';

// The drawn zone: a centre, a radius in metres (half the side for a square), and its shape.
// Shared by the map (ZoneCircle), the top bar (ZoneToolbar) and the side panel (ZonePanel).
export function useZone() {
  const [center, setCenter] = useState<LatLng | null>(null);
  const [radius, setRadius] = useState(0);
  const [shape, setShape] = useState<ZoneShape>('circle');

  const clear = useCallback(() => {
    setCenter(null);
    setRadius(0);
  }, []);

  return { center, setCenter, radius, setRadius, shape, setShape, clear };
}

export type Zone = ReturnType<typeof useZone>;
