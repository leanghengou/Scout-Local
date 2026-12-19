'use client';

import { useEffect, useState, type AnimationEvent } from 'react';

// Open/close for the popup. Closing plays the exit animation first, then onClose runs.
export function useDialogClose(onClose: () => void) {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setClosing(true);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Only the backdrop's exit animation finishing should close the popup.
  function handleAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (closing && event.target === event.currentTarget) {
      setClosing(false);
      onClose();
    }
  }

  return { closing, requestClose: () => setClosing(true), handleAnimationEnd };
}
