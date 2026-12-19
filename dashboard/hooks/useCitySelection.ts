'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getCities, type City } from '@/app/action/getCities';

const DEFAULT_CITY = 'Montreal';

// The cities for the market dropdown and the selected city. Starts on Montreal.
// onCityChosen runs whenever a city is selected; it must be a stable callback (useCallback).
export function useCitySelection(onCityChosen: (city: City) => void) {
  const [cities, setCities] = useState<City[]>([]);
  const [citiesError, setCitiesError] = useState(false);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const chooseCity = useCallback(
    (city: City) => {
      setSelectedCity(city);
      onCityChosen(city);
    },
    [onCityChosen]
  );

  // A city picked from the menu: clear ?business and ?detail from the URL first, so a lead
  // from the old city doesn't pull the map back. Then the map flies to the new city.
  const chooseCityFromMenu = useCallback(
    (city: City) => {
      router.replace(pathname, { scroll: false });
      chooseCity(city);
    },
    [router, pathname, chooseCity]
  );

  // Load the cities once, and start on Montreal (or the first city if Montreal is missing).
  useEffect(() => {
    getCities()
      .then((list) => {
        setCities(list);
        const start = list.find((city) => city.name === DEFAULT_CITY) ?? list[0] ?? null;
        if (start) chooseCity(start);
      })
      .catch((error) => {
        console.error(error);
        setCitiesError(true);
      });
  }, [chooseCity]);

  return { cities, citiesError, selectedCity, chooseCityFromMenu };
}
