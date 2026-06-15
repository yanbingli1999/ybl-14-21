import { CandyType, Station, Train, BOARD_SIZE, QualityGrade } from '@/types';

export const CANDY_CONFIG: Record<CandyType, { name: string; color: string; points: number; emoji: string }> = {
  strawberry: { name: '草莓糖', color: '#FF6B9D', points: 10, emoji: '🍓' },
  lemon: { name: '柠檬糖', color: '#FFD93D', points: 10, emoji: '🍋' },
  mint: { name: '薄荷糖', color: '#6BCB77', points: 10, emoji: '🍀' },
  blueberry: { name: '蓝莓糖', color: '#4D96FF', points: 10, emoji: '🫐' },
  grape: { name: '葡萄糖', color: '#9B59B6', points: 10, emoji: '🍇' },
  rainbow: { name: '彩虹糖', color: 'linear-gradient(135deg, #FF6B9D, #FFD93D, #6BCB77, #4D96FF, #9B59B6)', points: 50, emoji: '🌈' },
  bomb: { name: '炸弹糖', color: '#FF4757', points: 30, emoji: '💣' },
};

export const STATIONS: Station[] = [
  {
    id: 'candy-town',
    name: '糖果小镇',
    reputationRequired: 0,
    themeColor: '#FF6B9D',
    description: '甜蜜的起点，适合新手列车长',
  },
  {
    id: 'lemon-estate',
    name: '柠檬庄园',
    reputationRequired: 100,
    themeColor: '#FFD93D',
    description: '酸爽的柠檬订单，需要更多技巧',
  },
  {
    id: 'mint-forest',
    name: '薄荷森林',
    reputationRequired: 300,
    themeColor: '#6BCB77',
    description: '急单频发的森林车站',
  },
  {
    id: 'blueberry-port',
    name: '蓝莓港口',
    reputationRequired: 600,
    themeColor: '#4D96FF',
    description: '大额订单的港口贸易站',
  },
  {
    id: 'grape-castle',
    name: '葡萄城堡',
    reputationRequired: 1000,
    themeColor: '#9B59B6',
    description: '皇家级别的复杂订单',
  },
];

export const INITIAL_TRAIN: Train = {
  id: 'candy-express',
  name: '糖果快车',
  carriages: [
    { id: 'car-1', candyType: 'strawberry', capacity: 20, currentLoad: 0 },
    { id: 'car-2', candyType: 'lemon', capacity: 20, currentLoad: 0 },
    { id: 'car-3', candyType: 'mint', capacity: 20, currentLoad: 0 },
    { id: 'car-4', candyType: 'blueberry', capacity: 20, currentLoad: 0 },
    { id: 'car-5', candyType: 'grape', capacity: 20, currentLoad: 0 },
  ],
};

export const QUALITY_GRADE_CONFIG: Record<QualityGrade, {
  minScore: number;
  color: string;
  emoji: string;
  coinMultiplier: number;
  stationDiscountRate: number;
  bonusCoins: number;
  description: string;
}> = {
  SSS: { minScore: 90, color: '#FF1493', emoji: '💎', coinMultiplier: 2.0, stationDiscountRate: 0, bonusCoins: 200, description: '传奇品质！顶级工艺' },
  SS:  { minScore: 80, color: '#FFD700', emoji: '🏆', coinMultiplier: 1.6, stationDiscountRate: 0, bonusCoins: 120, description: '超高品质！金牌制造' },
  S:   { minScore: 70, color: '#9B59B6', emoji: '⭐', coinMultiplier: 1.3, stationDiscountRate: 0, bonusCoins: 60,  description: '优秀品质！超出预期' },
  A:   { minScore: 60, color: '#4D96FF', emoji: '👍', coinMultiplier: 1.1, stationDiscountRate: 0, bonusCoins: 20,  description: '良好品质，稳定可靠' },
  B:   { minScore: 45, color: '#6BCB77', emoji: '✅', coinMultiplier: 1.0, stationDiscountRate: 0, bonusCoins: 0,   description: '合格品质，符合标准' },
  C:   { minScore: 30, color: '#FF9F43', emoji: '⚠️', coinMultiplier: 0.85, stationDiscountRate: 0.1, bonusCoins: 0, description: '勉强合格，略有瑕疵' },
  D:   { minScore: 0,  color: '#FF4757', emoji: '❌', coinMultiplier: 0.6, stationDiscountRate: 0.25, bonusCoins: 0,  description: '不合格！严重压价' },
};

export const QUALITY_WEIGHTS = {
  AVG_MATCH_LENGTH: 0.3,
  MAX_MATCH_LENGTH: 0.2,
  MAX_COMBO: 0.25,
  SPECIAL_USAGE: 0.15,
  TOTAL_MATCHES: 0.1,
};

export const INSPECTION_CONFIG = {
  SAMPLE_COUNT_BASIC: 5,
  SAMPLE_COUNT_PREMIUM: 12,
  COST_BASIC: 20,
  COST_PREMIUM: 60,
  ACCURACY_BASIC: 0.6,
  ACCURACY_PREMIUM: 0.9,
  QUALITY_PERFECT_CHANCE: 0.2,
  QUALITY_GOOD_CHANCE: 0.4,
  QUALITY_NORMAL_CHANCE: 0.3,
  QUALITY_DEFECTIVE_CHANCE: 0.1,
};

export const GAME_CONFIG = {
  BOARD_SIZE,
  INITIAL_MOVES: 30,
  COMBO_BONUS_MULTIPLIER: 0.5,
  MATCH_MIN: 3,
  FOUR_MATCH_SPECIAL: 'bomb' as const,
  FIVE_MATCH_SPECIAL: 'rainbow' as const,
  DISPATCH_BASE_REWARD: 50,
  MISMATCH_PENALTY_RATE: 0.3,
  URGENT_BONUS_RATE: 0.5,
  REPUTATION_PER_SUCCESS: 10,
  REPUTATION_PER_FAIL: -5,
  LOAD_PER_MATCH: 1,
};
