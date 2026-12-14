'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import { setWorkerUrl } from 'maplibre-gl';

// Colored copy of OpenFreeMap "positron" (street names, no shop/POI icons).
// Generated into public/ from the Positron style with tweaked colors.
const BASEMAP_STYLE = '/map-style.json';

// Served from public/ (copied from node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs).
setWorkerUrl('/maplibre-gl-worker.mjs');

// Adds the MapLibre street layer to the Leaflet map.
export default function Basemap() {
  const map = useMap();

  useEffect(() => {
    // Wait until Leaflet has finished setting up the map (panes, container)
    // before attaching the MapLibre layer; adding it too early on first mount
    // throws "can't access property _leaflet_pos, el is undefined".
    let layer: ReturnType<typeof maplibreGL> | null = null;
    let cancelled = false;

    map.whenReady(() => {
      if (cancelled) return;
      layer = maplibreGL({ style: BASEMAP_STYLE }).addTo(map);
      map.attributionControl.addAttribution('&copy; OpenStreetMap contributors');
    });

    return () => {
      cancelled = true;
      layer?.remove();
    };
  }, [map]);

  return null;
}
