import type { Backend } from './types';

export const isDemo = import.meta.env.DEV && import.meta.env.MODE === 'demo';

export const backend: Backend = isDemo ? (await import('./demo')).backend : (await import('./supabase')).backend;
