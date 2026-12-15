import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from 'react';
import { backend } from './backend';
import type { Metrics } from './types';

const KEY = 'renewea:figures';
// Shown only until the first successful load on a device.
const LAST_PUBLISHED: Metrics = { currentKg: 7450, targetKg: 10000, volunteersCount: 524, eventsCount: 112, communitiesCount: 4, schoolsCount: 3 };

function cached(): Metrics {
  try {
    return { ...LAST_PUBLISHED, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return LAST_PUBLISHED;
  }
}

const MetricsContext = createContext<Metrics>(LAST_PUBLISHED);
export const useMetrics = () => useContext(MetricsContext);

export function MetricsProvider({ children }: { children: ReactNode }) {
  const [metrics, setMetrics] = useState(cached);
  useEffect(() => {
    let on = true;
    const apply = (m: Metrics) => {
      if (!on) return;
      setMetrics(m);
      try {
        localStorage.setItem(KEY, JSON.stringify(m));
      } catch { /* private browsing */ }
    };
    backend.getMetrics().then(apply, (e) => console.warn('Using saved figures:', e.message));
    const off = backend.onMetrics(apply);
    return () => {
      on = false;
      off();
    };
  }, []);
  return createElement(MetricsContext.Provider, { value: metrics }, children);
}
