import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { HotspotDef, ProductDef } from './content/showroom';
import { HOTSPOTS } from './content/showroom';
import { setItem } from './storage';

export type ZoneId = 'welcome' | 'heritage' | 'showroom' | 'clean' | 'academy';
export const ZONES: ZoneId[] = ['welcome', 'heritage', 'showroom', 'clean', 'academy'];

interface AppState {
  zone: ZoneId;
  setZone: (z: ZoneId) => void;
  hotspot: HotspotDef;
  goTo: (h: HotspotDef) => void;
  product: ProductDef | null;
  openProduct: (p: ProductDef | null) => void;
  low: boolean;
  setLow: (v: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children, initialLow }: { children: ReactNode; initialLow: boolean }) {
  const [zone, setZoneRaw] = useState<ZoneId>('showroom');
  const [hotspot, setHotspot] = useState<HotspotDef>(HOTSPOTS[0]);
  const [product, setProduct] = useState<ProductDef | null>(null);
  const [low, setLowRaw] = useState(initialLow);
  const [toast, setToast] = useState<string | null>(null);

  const value = useMemo<AppState>(
    () => ({
      zone,
      setZone: (z) => {
        setZoneRaw(z);
        setProduct(null);
        setHotspot(HOTSPOTS[0]);
      },
      hotspot,
      goTo: setHotspot,
      product,
      openProduct: setProduct,
      low,
      setLow: (v) => {
        setItem('wake.low', v ? '1' : '0');
        setLowRaw(v);
      },
      toast,
      showToast: (msg) => {
        setToast(msg);
        window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
      },
    }),
    [zone, hotspot, product, low, toast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}
