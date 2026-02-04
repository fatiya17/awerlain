import { create } from 'zustand';

interface UserState {
    persona: 'STUDENT' | 'DEVELOPER' | 'WORKER' | 'FREELANCER';
    energyLevel: number;
    setPersona: (persona: 'STUDENT' | 'DEVELOPER' | 'WORKER' | 'FREELANCER') => void;
    setEnergyLevel: (level: number) => void;
}

export const useUserStore = create<UserState>((set) => ({
    persona: 'STUDENT',
    energyLevel: 5,
    setPersona: (persona) => set({ persona }),
    setEnergyLevel: (level) => set({ energyLevel: level }),
}));
