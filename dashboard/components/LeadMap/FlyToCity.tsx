'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import type { City } from '@/app/action/getCities';

// When the selected city changes in the market dropdown, fly the camera to that city.
export default function FlyToCity({ city }: { city: City | null }) {
  const map = useMap();

  useEffect(() => {
    if (!city) return;
    map.flyTo([city.lat, city.lng], city.zoom, { duration: 0.8 });
  }, [city, map]);

  return null;
}
