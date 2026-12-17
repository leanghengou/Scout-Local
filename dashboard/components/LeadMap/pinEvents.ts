import type { LatLng, LeafletEvent, Map as LeafletMap, Marker as LeafletMarker } from 'leaflet';
import { animate, type AnimationPlaybackControls } from 'motion/react';

// Hovering a pin opens its card. Leaving the pin closes the card after a short delay, unless the
// cursor has moved onto the card. Clicking a pin also opens the card.
const CLOSE_DELAY_MS = 200;
const closeTimers = new WeakMap<LeafletMarker, number>();
const wiredCards = new WeakSet<HTMLElement>();

let panControls: AnimationPlaybackControls | null = null;

// Centres the map on `target` with a soft ease-in-out. Latitude and longitude are interpolated
// directly, which is accurate enough over the short distances a pan covers.
function panTo(map: LeafletMap, target: LatLng) {
  panControls?.stop();
  const from = map.getCenter();
  const zoom = map.getZoom();
  panControls = animate(0, 1, {
    duration: 0.85,
    ease: [0.6, 0, 0.4, 1],
    onUpdate: (t) =>
      map.setView(
        [from.lat + (target.lat - from.lat) * t, from.lng + (target.lng - from.lng) * t],
        zoom,
        { animate: false }
      ),
  });
}

function cancelClose(marker: LeafletMarker) {
  window.clearTimeout(closeTimers.get(marker));
  closeTimers.delete(marker);
}

function closeSoon(marker: LeafletMarker) {
  cancelClose(marker);
  closeTimers.set(
    marker,
    window.setTimeout(() => marker.closePopup(), CLOSE_DELAY_MS)
  );
}

// Event handlers shared by every lead pin. Each one reads the pin from e.target.
export const pinEventHandlers = {
  mouseover(e: LeafletEvent) {
    const marker = e.target as LeafletMarker;
    cancelClose(marker);
    // Centre the pin so there's room for its card above it. Leaflet keeps the map on the
    // layer as _map; there's no public getter for it.
    const map = (marker as unknown as { _map?: LeafletMap })._map;
    if (map) panTo(map, marker.getLatLng());
    marker.openPopup();
  },
  mouseout(e: LeafletEvent) {
    closeSoon(e.target as LeafletMarker);
  },
  // Leaflet toggles the card on click, which would close one opened by hover.
  // Opening it again here keeps it open.
  click(e: LeafletEvent) {
    const marker = e.target as LeafletMarker;
    cancelClose(marker);
    marker.openPopup();
  },
  // Keep the card open while the cursor is over it. Wire its listeners once.
  popupopen(e: LeafletEvent) {
    const marker = e.target as LeafletMarker;
    const card = marker.getPopup()?.getElement();
    if (!card || wiredCards.has(card)) return;
    wiredCards.add(card);
    card.addEventListener('mouseenter', () => cancelClose(marker));
    card.addEventListener('mouseleave', () => closeSoon(marker));
  },
};
