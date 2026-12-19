import type { LatLng, LeafletEvent, Map as LeafletMap, Marker as LeafletMarker } from 'leaflet';
import { animate, type AnimationPlaybackControls } from 'motion/react';

// Hovering a pin opens its card. Leaving the pin closes the card after a short delay, unless the
// cursor has moved onto the card. Clicking a pin opens the card and centres the pin and card on the map.
const CLOSE_DELAY_MS = 200;
// Card height (px) to plan for if the card hasn't been drawn yet; the real height is used when it has.
const CARD_HEIGHT_FALLBACK = 340;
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
  // Hover only opens the card. The map doesn't move, so moving the mouse across pins doesn't shake it.
  mouseover(e: LeafletEvent) {
    const marker = e.target as LeafletMarker;
    cancelClose(marker);
    marker.openPopup();
  },
  mouseout(e: LeafletEvent) {
    closeSoon(e.target as LeafletMarker);
  },
  // Click centres the pin and its card together, so the card above the pin isn't cut off at the top,
  // and keeps the card open. Leaflet toggles the card on click, which would close one opened by
  // hover, so open it again here.
  click(e: LeafletEvent) {
    const marker = e.target as LeafletMarker;
    cancelClose(marker);
    marker.openPopup();
    // Leaflet keeps the map on the layer as _map; there's no public getter for it.
    const map = (marker as unknown as { _map?: LeafletMap })._map;
    if (!map) return;
    // Aim half a card above the pin: the pin lands below the middle and the card fits above it.
    const zoom = map.getZoom();
    const cardHeight = marker.getPopup()?.getElement()?.offsetHeight || CARD_HEIGHT_FALLBACK;
    const pin = map.project(marker.getLatLng(), zoom);
    panTo(map, map.unproject(pin.subtract([0, cardHeight / 2]), zoom));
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
