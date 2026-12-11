// 존별 핫스팟·AI 직원 배치. M2에서 content/zones.json + 실사 스플랫으로 대체한다.
import type { HotspotDef, Vec3 } from './showroom';
import { HOTSPOTS as SHOWROOM_HOTSPOTS } from './showroom';

export type ZoneId = 'welcome' | 'heritage' | 'showroom' | 'clean' | 'academy';
export const ZONES: ZoneId[] = ['welcome', 'heritage', 'showroom', 'clean', 'academy'];

export type AgentId = 'docent' | 'desk' | 'compliance' | 'onboarding' | 'coach';

export interface AgentPlacement {
  id: AgentId;
  position: Vec3;
  rotY: number; // 바라보는 방향 (라디안)
  color: string;
}

export interface ZoneDef {
  hotspots: HotspotDef[];
  agents: AgentPlacement[];
}

export const AGENT_COLORS: Record<AgentId, string> = {
  docent: '#7d2236',
  desk: '#2f4a6b',
  compliance: '#3f5d47',
  onboarding: '#b07a3a',
  coach: '#4b2a5e',
};

export const ZONE_DEFS: Record<ZoneId, ZoneDef> = {
  welcome: {
    hotspots: [
      { id: 'entry', position: [0, 1.6, 5.6], lookAt: [0, 1.6, -6] },
      { id: 'center', position: [0, 1.6, 1.2], lookAt: [-1.6, 1.3, -2.4] },
      { id: 'desk', position: [2.6, 1.6, 0.4], lookAt: [4.4, 1.3, -3.4] },
    ],
    agents: [
      { id: 'docent', position: [-1.6, 0, -2.4], rotY: 0.25, color: AGENT_COLORS.docent },
      { id: 'desk', position: [4.4, 0, -3.9], rotY: -0.35, color: AGENT_COLORS.desk },
    ],
  },
  heritage: {
    hotspots: [
      { id: 'mouth', position: [0, 1.6, 7.5], lookAt: [0, 1.5, -9] },
      { id: 'mid', position: [0, 1.6, 2.2], lookAt: [-3, 1.7, 0] },
      { id: 'deep', position: [0, 1.6, -3.6], lookAt: [0, 1.9, -9.5] },
    ],
    agents: [],
  },
  showroom: {
    hotspots: SHOWROOM_HOTSPOTS,
    agents: [{ id: 'compliance', position: [2.6, 0, -7.6], rotY: -0.3, color: AGENT_COLORS.compliance }],
  },
  clean: {
    hotspots: [
      { id: 'entry', position: [0, 1.6, 5], lookAt: [0, 1.2, -3] },
      { id: 'stations', position: [0, 1.6, 0.6], lookAt: [0, 0.9, -2.6] },
      { id: 'window', position: [0, 1.6, -3.6], lookAt: [0, 2.2, -6] },
      { id: 'guide', position: [3.2, 1.6, 2], lookAt: [5.2, 1.4, 0.4] },
    ],
    agents: [{ id: 'onboarding', position: [5.2, 0, 0.4], rotY: -1.2, color: AGENT_COLORS.onboarding }],
  },
  academy: {
    hotspots: [
      { id: 'back', position: [0, 1.7, 5.4], lookAt: [0, 2, -8] },
      { id: 'front', position: [0, 1.6, -3.4], lookAt: [0, 2.3, -8] },
      { id: 'coach', position: [1.6, 1.6, -4.4], lookAt: [3.6, 1.4, -6.4] },
      { id: 'hall', position: [0, 1.6, 3.8], lookAt: [0, 2, 8] },
    ],
    agents: [{ id: 'coach', position: [3.6, 0, -6.4], rotY: -0.5, color: AGENT_COLORS.coach }],
  },
};

/** 자동 투어 순서: [존, 핫스팟 번호, 자막 키] */
export const TOUR: [ZoneId, number, string][] = [
  ['welcome', 0, 'tour.t1'],
  ['welcome', 1, 'tour.t2'],
  ['heritage', 0, 'tour.t3'],
  ['heritage', 2, 'tour.t4'],
  ['showroom', 0, 'tour.t5'],
  ['showroom', 1, 'tour.t6'],
  ['clean', 1, 'tour.t7'],
  ['clean', 2, 'tour.t8'],
  ['academy', 1, 'tour.t9'],
  ['academy', 3, 'tour.t10'],
];
