'use client';

import 'leaflet/dist/leaflet.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import './LeadPin.css';
import './LeadMap.css';
import { useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Marker as LeafletMarker } from 'leaflet';
import { MapContainer, Marker, ZoomControl } from 'react-leaflet';
import type { Lead, LeadStatus } from './types';
import { LEGEND } from './colors';
import { scoreIcon } from './scoreIcon';
import { scoreLead } from '@/lib/scoreLead';
import Basemap from './Basemap';
import MapResize from './MapResize';
import LeadPopup from './LeadPopup';
import { pinEventHandlers } from './pinEvents';
import FocusSelectedLead from './FocusSelectedLead';
import FlyToCity from './FlyToCity';
import LeadDetail from '../LeadDetail/LeadDetail';
import type { City } from '@/app/action/getCities';
import ZoneCircle from '../zoneCircle/zoneCircle';
import MapToolbar from '../zoneCircle/MapToolbar';
import { useMapTool } from '../zoneCircle/useMapTool';
import { useZone } from '../zoneCircle/useZone';
import ZoneToolbar from '../zoneCircle/ZoneToolbar';
import ZonePanel from '../zoneCircle/ZonePanel';

export default function LeadMap({
  leads,
  onCalled,
  selectedCity,
  onZoneScanned,
}: {
  leads: Lead[];
  onCalled: (businessId: string, status: LeadStatus) => void;
  selectedCity: City | null;
  // Runs after a zone scan, so the page reloads its leads (new pins appear).
  onZoneScanned?: () => void;
}) {
  // Leaflet marker per lead, so the list can open a lead's popup.
  const markers = useRef(new Map<string, LeafletMarker>());

  // ?detail=<id> opens the detail panel over the map (set by the popup's "Details" button).
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const detailLead = leads.find((l) => l.google_place_id === searchParams.get('detail')) ?? null;

  // Map tool: move (V or A) or zone (O). A finished zone drawing switches back to move.
  const { tool, setTool } = useMapTool();
  const zone = useZone();

  const closeDetail = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('detail');
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <div className="lead-map relative h-full w-full">
      {/* Keyed on bfcacheId: Leaflet can't reuse a container Next hid when you left the page,
          so a new bfcacheId (a fresh navigation to the page) gets a brand-new map. */}
      <MapContainer
        key={router.bfcacheId}
        center={[45.5019, -73.5674]}
        zoom={12}
        minZoom={11}
        zoomControl={false}
        style={{ height: '100%', width: '100%' }}
      >
        {/* Zoom buttons at the bottom-left, above the legend (see LeadMap.css) */}
        <ZoomControl position="bottomleft" />
        <Basemap />
        <MapResize />

        <FlyToCity city={selectedCity} />
        <ZoneCircle zone={zone} tool={tool} onDrawn={() => setTool('move')} />
        <FocusSelectedLead leads={leads} markers={markers.current} />

        {leads.map((lead) => (
          <Marker
            key={lead.google_place_id}
            position={[lead.lat, lead.lng]}
            icon={scoreIcon(scoreLead(lead), lead.called, lead.status)}
            eventHandlers={pinEventHandlers}
            ref={(marker) => {
              if (marker) markers.current.set(lead.google_place_id, marker);
              else markers.current.delete(lead.google_place_id);
            }}
          >
            <LeadPopup lead={lead} onCalled={onCalled} />
          </Marker>
        ))}
      </MapContainer>

      {/* Map tools at the top-left (the zoom buttons moved to the bottom-left) */}
      <div className="absolute left-4 top-4 z-[1000]">
        <MapToolbar tool={tool} onChange={setTool} />
      </div>

      {/* Zone bar at the top-centre, only in drawing mode: clicking the arrow (Move) closes it */}
      {tool === 'zone' && (
        <div className="absolute left-1/2 top-3 z-[1000] -translate-x-1/2">
          <ZoneToolbar shape={zone.shape} onShapeChange={zone.setShape} />
        </div>
      )}

      {/* Zone panel at the top-right, once a zone exists */}
      {zone.center && (
        <div className="absolute bottom-5 right-2 top-5 z-[1000] w-[360px] max-w-full">
          <ZonePanel
            zone={zone}
            cityId={selectedCity?.id ?? null}
            onClose={zone.clear}
            onScanned={onZoneScanned}
          />
        </div>
      )}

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

      {detailLead && <LeadDetail lead={detailLead} onClose={closeDetail} />}
    </div>
  );
}
