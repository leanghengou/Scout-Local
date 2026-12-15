'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

// Leaflet doesn't notice when its container changes size (the sidebar opening or closing).
// Tell it to recalculate, so tiles and markers stay in place.
export default function MapResize() {
  const map = useMap();

  // Resize once, when the sidebar finishes animating, not on every frame: the MapLibre layer
  // redraws its canvas on each resize, which looks like jitter during the animation.
  useEffect(() => {
    const onTransitionEnd = (event: TransitionEvent) => {
      const target = event.target as HTMLElement;
      if (event.propertyName === 'width' && target.classList.contains('sidebar-shell')) {
        map.invalidateSize({ pan: false });
      }
    };
    document.addEventListener('transitionend', onTransitionEnd);
    return () => document.removeEventListener('transitionend', onTransitionEnd);
  }, [map]);

  return null;
}
