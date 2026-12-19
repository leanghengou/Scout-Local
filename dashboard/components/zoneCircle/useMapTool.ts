'use client';

import { useEffect, useState } from 'react';

export type MapTool = 'move' | 'zone';

// Keyboard shortcuts: V or A = move, O = zone, Escape = move (ZoneCircle also clears the circle).
const KEY_TO_TOOL: Record<string, MapTool> = {
  v: 'move',
  a: 'move',
  o: 'zone',
  escape: 'move',
};

// Typing in a field must not switch tools.
function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
}

// Which map tool is active. Starts on move.
export function useMapTool() {
  const [tool, setTool] = useState<MapTool>('move');

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTyping(event.target)) return;
      const next = KEY_TO_TOOL[event.key.toLowerCase()];
      if (next) setTool(next);
    }
    // Capture phase, so Leaflet's Escape (closes an open popup and stops the event) can't hide it.
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, []);

  return { tool, setTool };
}
