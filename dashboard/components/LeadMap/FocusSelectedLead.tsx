'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useMap } from 'react-leaflet';
import type { Marker as LeafletMarker } from 'leaflet';
import type { Lead } from './types';

// When a lead is picked in the list (?business=<google_place_id>), fly the camera to it
// and open its popup.
export default function FocusSelectedLead({
  leads,
  markers,
}: {
  leads: Lead[];
  markers: Map<string, LeafletMarker>;
}) {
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
