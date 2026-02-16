export interface BirthInfo {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  isLunar: boolean;
}

export interface Palja {
  yearGan: string;
  yearJi: string;
  monthGan: string;
  monthJi: string;
  dayGan: string;
  dayJi: string;
  hourGan: string;
  hourJi: string;
}

export interface PaljaDisplay {
  year: string;
  month: string;
  day: string;
  hour: string;
  full: string;
}

export interface FortuneResult {
  wealth: string;
  love: string;
  career: string;
  health: string;
  overall: string;
  raw: string;
}

export interface AnalysisState {
  isLoading: boolean;
  error: string | null;
  result: FortuneResult | null;
  paljaDisplay: PaljaDisplay | null;
}

export interface SavedResult {
  id: string;
  birthInfo: BirthInfo;
  paljaDisplay: PaljaDisplay;
  result: FortuneResult;
  createdAt: string;
}
