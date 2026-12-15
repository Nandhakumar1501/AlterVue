import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SimulationMode } from '@altervue/shared';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  isGuestDemo?: boolean;
}

interface AppState {
  user: AuthUser | null;
  theme: 'light' | 'dark';
  highContrast: boolean;
  reducedMotion: boolean;
  fontScale: 100 | 110 | 125 | 150;
  enhancedFocus: boolean;
  simulationMode: SimulationMode;
  simulationIntensity: number;
  setUser: (user: AuthUser | null) => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setHighContrast: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setFontScale: (v: 100 | 110 | 125 | 150) => void;
  setEnhancedFocus: (v: boolean) => void;
  setSimulationMode: (mode: SimulationMode) => void;
  setSimulationIntensity: (intensity: number) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      theme: 'light',
      highContrast: false,
      reducedMotion: false,
      fontScale: 100,
      enhancedFocus: false,
      simulationMode: 'original',
      simulationIntensity: 100,
      setUser: (user) => set({ user }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      setTheme: (theme) => set({ theme }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setFontScale: (fontScale) => set({ fontScale }),
      setEnhancedFocus: (enhancedFocus) => set({ enhancedFocus }),
      setSimulationMode: (simulationMode) => set({ simulationMode }),
      setSimulationIntensity: (simulationIntensity) => set({ simulationIntensity }),
    }),
    { name: 'altervue-app-state' }
  )
);
