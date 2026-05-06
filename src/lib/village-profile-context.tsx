"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

interface VillageProfileData {
  villageName: string;
  district: string;
  regency: string;
  province: string;
  vision: string | null;
  mission: string | null;
  history: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  headName: string | null;
  headNip: string | null;
  organizationChart: string | null;
}

interface VillageProfileContextType {
  villageProfile: VillageProfileData | null;
  loading: boolean;
  refetch: () => void;
}

const VillageProfileContext = createContext<VillageProfileContextType>({
  villageProfile: null,
  loading: true,
  refetch: () => {},
});

export function VillageProfileProvider({ children }: { children: ReactNode }) {
  const [villageProfile, setVillageProfile] = useState<VillageProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/village-profile");
      const data = await res.json();
      if (data.success && data.data) {
        setVillageProfile(data.data);
      }
    } catch {
      // silent fail - defaults will be used
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return (
    <VillageProfileContext.Provider value={{ villageProfile, loading, refetch: fetchProfile }}>
      {children}
    </VillageProfileContext.Provider>
  );
}

export function useVillageProfile() {
  return useContext(VillageProfileContext);
}

