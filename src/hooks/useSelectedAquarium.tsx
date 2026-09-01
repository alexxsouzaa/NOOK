import React, { createContext, useContext, useState, ReactNode } from 'react';

interface SelectedAquariumContextType {
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
}

const SelectedAquariumContext = createContext<SelectedAquariumContextType>({
  selectedId: null,
  setSelectedId: () => {},
});

export function SelectedAquariumProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <SelectedAquariumContext.Provider value={{ selectedId, setSelectedId }}>
      {children}
    </SelectedAquariumContext.Provider>
  );
}

export function useSelectedAquarium() {
  return useContext(SelectedAquariumContext);
}
