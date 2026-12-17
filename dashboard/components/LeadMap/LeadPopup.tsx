'use client';

import { Popup, useMap } from 'react-leaflet';
import StoreCard from '../StoreCard/StoreCard';
import type { Lead, LeadStatus } from './types';

// Popup content for one lead. Lives inside the map so it can close its own popup.
export default function LeadPopup({
  lead,
  onCalled,
}: {
  lead: Lead;
  onCalled: (businessId: string, status: LeadStatus) => void;
}) {
  const map = useMap();
  return (
    // autoPan is off so that hovering a pin near the map edge doesn't pan the map.
    <Popup closeButton={false} autoPan={false} className="store-card-popup" minWidth={300} maxWidth={300}>
      <StoreCard lead={lead} onClose={() => map.closePopup()} onCalled={onCalled} />
    </Popup>
  );
}
