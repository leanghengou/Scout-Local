'use client';

import 'leaflet/dist/leaflet.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect } from 'react';
import { MapContainer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import { setWorkerUrl } from 'maplibre-gl';
import StoreCard from './StoreCard';

// Colored copy of OpenFreeMap "positron" (street names, no shop/POI icons).
// Generated into public/ from the Positron style with tweaked colors.
const BASEMAP_STYLE = '/map-style.json';

// Served from public/ (copied from node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs).
setWorkerUrl('/maplibre-gl-worker.mjs');

export type Lead = {
  id: string;
  google_place_id: string;
  name: string;
  address: string;
  website: string | null;
  rating: number | null;
  review_count: number;
  lead_score: number;
  lat: number;
  lng: number;
  // Optional until the API provides them. Missing = unknown, so nothing is shown.
  phone?: string | null;
  status?: 'not_contacted' | 'called';
};

function scoreColor(score: number) {
  if (score >= 60) return '#dc2626';
  if (score >= 30) return '#f59e0b';
  return '#16a34a';
}

function Basemap() {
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

// Popup content for one lead. Lives inside the map so it can close its own popup.
function LeadPopup({ lead }: { lead: Lead }) {
  const map = useMap();
  return (
    <Popup
      closeButton={false}
      className="store-card-popup"
      minWidth={300}
      maxWidth={300}
    >
      <StoreCard lead={lead} onClose={() => map.closePopup()} />
    </Popup>
  );
}

export default function LeadMap({ leads }: { leads: Lead[] }) {

  return (
    <MapContainer
     center={[45.5019, -73.5674]}
      zoom={12}
      style={{ height: '100%', width: '100%' }}
    >
      <Basemap />
      {leads.map((lead) => (
        <CircleMarker
          key={lead.google_place_id}
          center={[lead.lat, lead.lng]}
          radius={8}
          pathOptions={{ color: scoreColor(lead.lead_score), fillOpacity: 0.8 }}
        >
          <LeadPopup lead={lead} />
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
