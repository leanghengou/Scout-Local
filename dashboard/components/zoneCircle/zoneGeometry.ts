'use client';

import L, { type LatLng, type LeafletMouseEvent, type Map as LeafletMap } from 'leaflet';

// Shapes a zone can take. For a circle, `radius` is the circle's radius. For a square,
// `radius` is half the side, so the square reaches the same distance from its centre.
export type ZoneShape = 'circle' | 'square';
export type Bounds = [[number, number], [number, number]];

export const TEAL = '#2B9C9A';
export const GRID = 6; // tiles per side

// Square handle. The cursor is set on the handle itself, because Leaflet's marker cursor would win otherwise.
function makeHandle(cursor: string) {
  return L.divIcon({
    className: '',
    html: `<div style="width:12px;height:12px;background:#fff;border:2px solid ${TEAL};border-radius:2px;cursor:${cursor};"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
}

// Centre handle: drag it to move the zone.
export const CENTRE_HANDLE = makeHandle('move');
// Side handle (east side): press and drag sideways to resize.
export const EDGE_HANDLE = makeHandle('ew-resize');

// metres → degrees around a latitude
export function offsets(center: LatLng, radius: number) {
  const dLat = radius / 111320;
  const dLng = radius / (111320 * Math.cos((center.lat * Math.PI) / 180));
  return { dLat, dLng };
}

// Bounds of a square of half-side `radius` metres around the centre.
export function squareBounds(center: LatLng, radius: number): Bounds {
  const { dLat, dLng } = offsets(center, radius);
  return [
    [center.lat - dLat, center.lng - dLng],
    [center.lat + dLat, center.lng + dLng],
  ];
}

// The radius a pointer position gives for this shape. Circle: distance to the centre.
// Square: half the side, so the square reaches the pointer on its longer axis.
export function measure(shape: ZoneShape, center: LatLng, point: LatLng, map: LeafletMap): number {
  if (shape === 'circle') return map.distance(center, point);
  const north = map.distance(center, L.latLng(point.lat, center.lng));
  const east = map.distance(center, L.latLng(center.lat, point.lng));
  return Math.max(north, east);
}

// The length the user sees, in km: a circle's diameter-free radius, or a square's full side.
export function lengthKm(shape: ZoneShape, radius: number): number {
  const metres = shape === 'square' ? 2 * radius : radius;
  return Number((metres / 1000).toFixed(1));
}

// Label shown above a handle, e.g. "1 km". Fixed box, centred on the handle.
export function lengthLabel(km: number) {
  return L.divIcon({
    className: '',
    html: `<div style="width:64px;height:28px;display:flex;align-items:center;justify-content:center;background:#111;color:#fff;font:600 12px system-ui,sans-serif;border-radius:6px;white-space:nowrap;">${km} km</div>`,
    iconSize: [64, 28],
    iconAnchor: [32, 36],
  });
}

// Press on a handle and drag sideways to resize: right = bigger, left = smaller. Nothing follows
// the pointer; only the horizontal distance dragged counts. The map doesn't pan meanwhile.
// Listens on the window, so a release anywhere ends it.
export function beginHorizontalResize(
  e: LeafletMouseEvent,
  map: LeafletMap,
  startRadius: number,
  setRadius: (radius: number) => void,
) {
  L.DomEvent.stopPropagation(e);
  map.dragging.disable();
  const startX = e.originalEvent.clientX;
  // Metres per screen pixel at this latitude and zoom.
  const metresPerPixel = (156543.03392 * Math.cos((e.latlng.lat * Math.PI) / 180)) / 2 ** map.getZoom();

  function end() {
    window.removeEventListener('mousemove', move, true);
    window.removeEventListener('mouseup', end, true);
    map.dragging.enable();
  }

  function move(ev: MouseEvent) {
    // No button held any more (release happened somewhere we did not see): stop.
    if (ev.buttons === 0) return end();
    setRadius(Math.max(10, startRadius + (ev.clientX - startX) * metresPerPixel));
  }

  window.addEventListener('mousemove', move, true);
  window.addEventListener('mouseup', end, true);
}
