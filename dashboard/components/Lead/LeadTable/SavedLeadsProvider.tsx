'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Lead } from '@/components/LeadMap/types';
import { getSaveLead } from '@/app/action/getSaveLead';

type SavedLeadsValue = {
  savedItems: Lead[];
  // Reloads the saved list from the server.
  loadSaved: () => Promise<void>;
};

const SavedLeadsContext = createContext<SavedLeadsValue | null>(null);

// Holds the saved list so the lead table and the map popup share one copy.
export function SavedLeadsProvider({ children }: { children: ReactNode }) {
  const [savedItems, setSavedItems] = useState<Lead[]>([]);

  // Only accept a list, so a bad response leaves the saved list empty instead of crashing.
  const loadSaved = useCallback(async () => {
    try {
      const data = await getSaveLead();
      setSavedItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  return (
    <SavedLeadsContext.Provider value={{ savedItems, loadSaved }}>
      {children}
    </SavedLeadsContext.Provider>
  );
}

export function useSavedLeads(): SavedLeadsValue {
  const value = useContext(SavedLeadsContext);
  if (!value) throw new Error('useSavedLeads must be used inside SavedLeadsProvider');
  return value;
}
