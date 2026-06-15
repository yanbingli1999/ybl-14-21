export type CandyType =
  | 'strawberry'
  | 'lemon'
  | 'mint'
  | 'blueberry'
  | 'grape'
  | 'rainbow'
  | 'bomb';

export type SpecialCandyType = 'rainbow' | 'bomb' | null;

export type QualityGrade = 'SSS' | 'SS' | 'S' | 'A' | 'B' | 'C' | 'D';

export interface Candy {
  id: string;
  type: CandyType;
  row: number;
  col: number;
  isSpecial: boolean;
  specialType: SpecialCandyType;
  isMatched: boolean;
  isFalling: boolean;
}

export interface Position {
  row: number;
  col: number;
}

export interface MatchResult {
  candies: Candy[];
  positions: Position[];
  matchType: 'horizontal' | 'vertical' | 'both' | 'special';
  specialGenerated: SpecialCandyType;
  specialPosition: Position | null;
  hasSpecialCandy: boolean;
  matchLength: number;
}

export interface QualityMetrics {
  avgMatchLength: number;
  maxMatchLength: number;
  totalMatches: number;
  maxCombo: number;
  specialCandyUsage: number;
  totalSpecialTriggers: number;
  qualityScore: number;
  grade: QualityGrade;
}

export interface InspectSample {
  id: string;
  candyType: CandyType;
  quality: 'perfect' | 'good' | 'normal' | 'defective';
}

export interface InspectionResult {
  sampled: InspectSample[];
  defectRate: number;
  estimatedGrade: QualityGrade | null;
  estimatedQualityScore: number;
  recommendation: 'dispatch' | 'improve' | 'recall';
  costSpent: number;
}

export interface QualityAdjustment {
  grade: QualityGrade;
  qualityScore: number;
  coinMultiplier: number;
  stationDiscountRate: number;
  bonusCoins: number;
  description: string;
}

export interface Carriage {
  id: string;
  candyType: CandyType;
  capacity: number;
  currentLoad: number;
}

export interface Train {
  id: string;
  name: string;
  carriages: Carriage[];
}

export interface OrderItem {
  candyType: CandyType;
  quantity: number;
}

export interface StationOrder {
  id: string;
  stationId: string;
  stationName: string;
  items: OrderItem[];
  reward: number;
  penalty: number;
  isUrgent: boolean;
  urgentBonus: number;
}

export interface Station {
  id: string;
  name: string;
  reputationRequired: number;
  themeColor: string;
  description: string;
}

export interface PlayerProfile {
  id: string;
  name: string;
  coins: number;
  reputation: number;
  level: number;
  unlockedStations: string[];
}

export interface GameState {
  board: (Candy | null)[][];
  selectedCandy: Position | null;
  score: number;
  moves: number;
  combo: number;
  maxCombo: number;
  train: Train;
  currentOrder: StationOrder | null;
  currentStationId: string;
  isAnimating: boolean;
  gamePhase: 'playing' | 'dispatching' | 'result' | 'gameover';
  dispatchResult: DispatchResult | null;
  matchHistory: MatchResult[];
  specialTriggerCount: number;
  inspectionResult: InspectionResult | null;
}

export interface DispatchResult {
  success: boolean;
  matchRate: number;
  reward: number;
  penalty: number;
  mismatches: OrderItem[];
  correctItems: OrderItem[];
  reputationChange: number;
  baseReward: number;
  qualityAdjustment: QualityAdjustment;
  qualityMetrics: QualityMetrics;
  finalReward: number;
  inspectionResult: InspectionResult | null;
}

export interface StatsStep {
  id: string;
  date: string;
  totalMoves: number;
  bestMoves: number;
  gamesPlayed: number;
}

export interface StatsCombo {
  id: string;
  date: string;
  totalCombos: number;
  maxCombo: number;
  avgCombo: number;
}

export interface StatsMismatch {
  id: string;
  date: string;
  mismatchCount: number;
  totalPenalty: number;
  dispatches: number;
}

export interface StatsUrgent {
  id: string;
  date: string;
  urgentCount: number;
  successCount: number;
  successRate: number;
}

export interface StatsReputation {
  id: string;
  date: string;
  reputation: number;
  changeAmount: number;
}

export interface AllStats {
  steps: StatsStep[];
  combos: StatsCombo[];
  mismatches: StatsMismatch[];
  urgents: StatsUrgent[];
  reputations: StatsReputation[];
}

export const BOARD_SIZE = 8;
export const BASIC_CANDY_TYPES: CandyType[] = ['strawberry', 'lemon', 'mint', 'blueberry', 'grape'];
