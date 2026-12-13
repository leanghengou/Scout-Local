'use client';

import 'leaflet/dist/leaflet.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { divIcon } from 'leaflet';
import type { Marker as LeafletMarker } from 'leaflet';
import { MapContainer, Marker, Popup, useMap } from 'react-leaflet';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import { setWorkerUrl } from 'maplibre-gl';
import StoreCard from './StoreCard/StoreCard';

// Colored copy of OpenFreeMap "positron" (street names, no shop/POI icons).
// Generated into public/ from the Positron style with tweaked colors.
const BASEMAP_STYLE = '/map-style.json';

// Served from public/ (copied from node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs).
setWorkerUrl('/maplibre-gl-worker.mjs');

export type Lead = {
  business_id: string;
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
  // Opening and closing time as "HH:MM". Not stored yet, so they're usually missing.
  open_time?: string | null;
  close_time?: string | null;
  // Whether the lead is in the Saved list. Not returned by the API yet.
  saved?: boolean | null;
};

function scoreColor(score: number) {
  if (score >= 60) return '#dc2626';
  if (score >= 30) return '#f59e0b';
  return '#16a34a';
}

const LEGEND = [
  { label: '60+', color: '#dc2626' },
  { label: '30–59', color: '#f59e0b' },
  { label: 'Under 30', color: '#16a34a' },
];

// Numbered ball marker: the score inside a ring in the score colour.
function scoreIcon(score: number) {
  const color = scoreColor(score);
  return divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
    html: `<div style="width:28px;height:28px;box-sizing:border-box;border-radius:9999px;border:2px solid ${color};background:#fff;color:${color};display:flex;align-items:center;justify-content:center;font:600 11px/1 system-ui,sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.2)">${score}</div>`,
  });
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

// When a lead is picked in the list (?business=<google_place_id>), fly the camera to it
// and open its popup.
function FocusSelectedLead({ leads, markers }: { leads: Lead[]; markers: Map<string, LeafletMarker> }) {
  const map = useMap();
  const selectedId = useSearchParams().get('business');

  useEffect(() => {
    if (!selectedId) return;
    const lead = leads.find((l) => l.google_place_id === selectedId);
    const marker = markers.get(selectedId);
    if (!lead || !marker) return;

    map.once('moveend', () => marker.openPopup());
    map.flyTo([lead.lat, lead.lng], Math.max(map.getZoom(), 16), { duration: 0.8 });
  }, [selectedId, leads, markers, map]);

  return null;
}

export default function LeadMap({ leads }: { leads: Lead[] }) {
  // Leaflet marker per lead, so the list can open a lead's popup.
  const markers = useRef(new Map<string, LeafletMarker>());

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[45.5019, -73.5674]}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <Basemap />
        <FocusSelectedLead leads={leads} markers={markers.current} />
        {leads.map((lead) => (
          <Marker
            key={lead.google_place_id}
            position={[lead.lat, lead.lng]}
            icon={scoreIcon(lead.lead_score)}
            ref={(marker) => {
              if (marker) markers.current.set(lead.google_place_id, marker);
              else markers.current.delete(lead.google_place_id);
            }}
          >
            <LeadPopup lead={lead} />
          </Marker>
        ))}
      </MapContainer>

      {/* Legend */}
      <div
        className="absolute bottom-4 left-4 flex items-center gap-3 rounded-lg border border-neutral-200 bg-white/95 px-3 py-2 text-[11px] text-neutral-700 shadow-sm"
        style={{ zIndex: 1000 }}
      >
        <span className="font-semibold">Lead score</span>
        {LEGEND.map((item) => (
          <span key={item.label} className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
