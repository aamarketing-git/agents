import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { HotspotDef, ProductDef } from './content/showroom';
import { TOUR, ZONE_DEFS, ZONES, type AgentId, type ZoneId } from './content/zones';
import { setItem } from './storage';

export { ZONES };
export type { ZoneId };

/** 시뮬레이션용 이벤트 (실제 서비스에서는 Supabase events 테이블로 간다) */
export type SimEventType =
  | 'visit_start'
  | 'zone_enter'
  | 'hotspot_click'
  | 'product_view'
  | 'chat_message'
  | 'consult_request'
  | 'signup_click';

export interface SimEvent {
  type: SimEventType;
  target?: string;
  at: number;
}

export const SCORE_WEIGHTS: Record<SimEventType, number> = {
  visit_start: 5,
  zone_enter: 4,
  hotspot_click: 1,
  product_view: 8,
  chat_message: 6,
  consult_request: 30,
  signup_click: 20,
};

interface AppState {
  zone: ZoneId;
  setZone: (z: ZoneId) => void;
  hotspot: HotspotDef;
  goTo: (h: HotspotDef) => void;
  product: ProductDef | null;
  openProduct: (p: ProductDef | null) => void;
  agent: AgentId | null;
  openAgent: (a: AgentId | null) => void;
  low: boolean;
  setLow: (v: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  events: SimEvent[];
  track: (type: SimEventType, target?: string) => void;
  leads: number;
  addLead: () => void;
  touring: number | null; // 투어 단계 번호
  startTour: () => void;
  stopTour: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children, initialLow }: { children: ReactNode; initialLow: boolean }) {
  const [zone, setZoneRaw] = useState<ZoneId>('welcome');
  const [hotspot, setHotspot] = useState<HotspotDef>(ZONE_DEFS.welcome.hotspots[0]);
  const [product, setProduct] = useState<ProductDef | null>(null);
  const [agent, setAgent] = useState<AgentId | null>(null);
  const [low, setLowRaw] = useState(initialLow);
  const [toast, setToast] = useState<string | null>(null);
  const [events, setEvents] = useState<SimEvent[]>([{ type: 'visit_start', target: 'DEMO-001', at: Date.now() }]);
  const [leads, setLeads] = useState(0);
  const [touring, setTouring] = useState<number | null>(null);
  const tourTimer = useRef<number | undefined>(undefined);

  const track = useCallback((type: SimEventType, target?: string) => {
    setEvents((ev) => [...ev, { type, target, at: Date.now() }]);
  }, []);

  const changeZone = useCallback(
    (z: ZoneId, hotspotIndex = 0) => {
      setZoneRaw((cur) => {
        if (cur !== z) track('zone_enter', z);
        return z;
      });
      setHotspot(ZONE_DEFS[z].hotspots[hotspotIndex]);
    },
    [track],
  );

  const stopTour = useCallback(() => {
    window.clearTimeout(tourTimer.current);
    setTouring(null);
  }, []);

  // 자동 투어: 단계마다 존·핫스팟을 바꾸고 일정 시간 뒤 다음 단계로
  useEffect(() => {
    if (touring === null) return;
    const [z, h] = TOUR[touring];
    changeZone(z, h);
    tourTimer.current = window.setTimeout(() => {
      setTouring((s) => (s === null || s + 1 >= TOUR.length ? null : s + 1));
    }, 5200);
    return () => window.clearTimeout(tourTimer.current);
  }, [touring, changeZone]);

  const value = useMemo<AppState>(
    () => ({
      zone,
      setZone: (z) => {
        stopTour();
        setProduct(null);
        setAgent(null);
        changeZone(z);
      },
      hotspot,
      goTo: (h) => {
        stopTour();
        track('hotspot_click', h.id);
        setHotspot(h);
      },
      product,
      openProduct: (p) => {
        if (p) {
          stopTour();
          track('product_view', p.id);
        }
        setProduct(p);
      },
      agent,
      openAgent: (a) => {
        if (a) stopTour();
        setAgent(a);
      },
      low,
      setLow: (v) => {
        setItem('wake.low', v ? '1' : '0');
        setLowRaw(v);
      },
      toast,
      showToast: (msg) => {
        setToast(msg);
        window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3400);
      },
      events,
      track,
      leads,
      addLead: () => setLeads((n) => n + 1),
      touring,
      startTour: () => {
        setProduct(null);
        setAgent(null);
        setTouring(0);
      },
      stopTour,
    }),
    [zone, hotspot, product, agent, low, toast, events, leads, touring, changeZone, stopTour, track],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}
