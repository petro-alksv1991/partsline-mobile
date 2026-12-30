import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from './storage';

export type SearchTab = 'PLATE' | 'VEH' | 'VIN';

export type SelectedVehicle = {
  kTypeNumber: number;
  carName: string;
  mfrName: string;
  plate?: string;
  vin?: string;
  searchTab?: SearchTab;
};

type VehicleState = {
  selectedVehicle: SelectedVehicle | null;
  hydrated: boolean;
  setVehicle: (v: SelectedVehicle) => void;
  clearVehicle: () => void;
};

// Як VehicleContext на сайті (ключ partsline_vehicle).
export const useVehicle = create<VehicleState>()(
  persist(
    (set) => ({
      selectedVehicle: null,
      hydrated: false,
      setVehicle: (v) => set({ selectedVehicle: v }),
      clearVehicle: () => set({ selectedVehicle: null }),
    }),
    {
      name: 'partsline_vehicle',
      storage: persistStorage,
      partialize: (s) => ({ selectedVehicle: s.selectedVehicle }),
      onRehydrateStorage: () => () => useVehicle.setState({ hydrated: true }),
    },
  ),
);
