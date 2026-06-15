import {
  MatchResult,
  QualityMetrics,
  QualityGrade,
  QualityAdjustment,
  InspectionResult,
  InspectSample,
  Train,
  CandyType,
} from '@/types';
import { QUALITY_GRADE_CONFIG, QUALITY_WEIGHTS, INSPECTION_CONFIG } from '@/data/config';

function normalize(value: number, min: number, max: number): number {
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
}

export function calculateQualityMetrics(
  matchHistory: MatchResult[],
  maxCombo: number,
  specialTriggerCount: number
): QualityMetrics {
  const totalMatches = matchHistory.length;

  let totalMatchLength = 0;
  let maxMatchLength = 0;
  let specialUsageCount = 0;

  for (const match of matchHistory) {
    totalMatchLength += match.matchLength;
    if (match.matchLength > maxMatchLength) {
      maxMatchLength = match.matchLength;
    }
    if (match.hasSpecialCandy) {
      specialUsageCount++;
    }
  }

  const avgMatchLength = totalMatches > 0 ? totalMatchLength / totalMatches : 0;
  const specialCandyUsage = totalMatches > 0 ? specialUsageCount / totalMatches : 0;

  const avgMatchLengthScore = normalize(avgMatchLength, 3, 7);
  const maxMatchLengthScore = normalize(maxMatchLength, 3, 8);
  const maxComboScore = normalize(maxCombo, 1, 8);
  const specialUsageScore = normalize(specialCandyUsage, 0, 0.6);
  const totalMatchesScore = normalize(totalMatches, 5, 30);

  const qualityScore =
    avgMatchLengthScore * QUALITY_WEIGHTS.AVG_MATCH_LENGTH +
    maxMatchLengthScore * QUALITY_WEIGHTS.MAX_MATCH_LENGTH +
    maxComboScore * QUALITY_WEIGHTS.MAX_COMBO +
    specialUsageScore * QUALITY_WEIGHTS.SPECIAL_USAGE +
    totalMatchesScore * QUALITY_WEIGHTS.TOTAL_MATCHES;

  const grade = determineQualityGrade(qualityScore);

  return {
    avgMatchLength: Math.round(avgMatchLength * 100) / 100,
    maxMatchLength,
    totalMatches,
    maxCombo,
    specialCandyUsage: Math.round(specialCandyUsage * 100) / 100,
    totalSpecialTriggers: specialTriggerCount,
    qualityScore: Math.round(qualityScore * 10) / 10,
    grade,
  };
}

export function determineQualityGrade(score: number): QualityGrade {
  const grades: QualityGrade[] = ['SSS', 'SS', 'S', 'A', 'B', 'C', 'D'];
  for (const grade of grades) {
    if (score >= QUALITY_GRADE_CONFIG[grade].minScore) {
      return grade;
    }
  }
  return 'D';
}

export function calculateQualityAdjustment(
  metrics: QualityMetrics,
  baseReward: number
): QualityAdjustment {
  const config = QUALITY_GRADE_CONFIG[metrics.grade];

  const adjustedBase = Math.floor(baseReward * config.coinMultiplier);
  const discounted = Math.floor(adjustedBase * (1 - config.stationDiscountRate));
  const bonusCoins = config.bonusCoins;

  return {
    grade: metrics.grade,
    qualityScore: metrics.qualityScore,
    coinMultiplier: config.coinMultiplier,
    stationDiscountRate: config.stationDiscountRate,
    bonusCoins,
    description: config.description,
  };
}

export function performInspection(
  train: Train,
  matchHistory: MatchResult[],
  maxCombo: number,
  specialTriggerCount: number,
  currentCoins: number,
  tier: 'basic' | 'premium'
): InspectionResult | null {
  const config = tier === 'basic'
    ? { sampleCount: INSPECTION_CONFIG.SAMPLE_COUNT_BASIC, cost: INSPECTION_CONFIG.COST_BASIC, accuracy: INSPECTION_CONFIG.ACCURACY_BASIC }
    : { sampleCount: INSPECTION_CONFIG.SAMPLE_COUNT_PREMIUM, cost: INSPECTION_CONFIG.COST_PREMIUM, accuracy: INSPECTION_CONFIG.ACCURACY_PREMIUM };

  if (currentCoins < config.cost) {
    return null;
  }

  const totalLoad = train.carriages.reduce((sum, c) => sum + c.currentLoad, 0);
  if (totalLoad === 0) {
    return null;
  }

  const actualMetrics = calculateQualityMetrics(matchHistory, maxCombo, specialTriggerCount);

  const sampled: InspectSample[] = [];
  const loadedTypes: CandyType[] = [];

  for (const carriage of train.carriages) {
    for (let i = 0; i < carriage.currentLoad; i++) {
      loadedTypes.push(carriage.candyType);
    }
  }

  const shuffled = [...loadedTypes].sort(() => Math.random() - 0.5);
  const sampleSize = Math.min(config.sampleCount, shuffled.length);

  for (let i = 0; i < sampleSize; i++) {
    const candyType = shuffled[i];
    const rand = Math.random();
    const actualQuality = deriveSampleQuality(actualMetrics.qualityScore, rand);

    const accurateRoll = Math.random() < config.accuracy;
    const quality = accurateRoll ? actualQuality : randomQuality();

    sampled.push({
      id: `sample-${i}-${Math.random().toString(36).substring(2, 7)}`,
      candyType,
      quality,
    });
  }

  const defectiveCount = sampled.filter(s => s.quality === 'defective').length;
  const normalCount = sampled.filter(s => s.quality === 'normal').length;
  const defectRate = (defectiveCount + normalCount * 0.3) / sampled.length;

  const estimatedScoreBase = actualMetrics.qualityScore;
  const estimatedScoreNoise = (1 - config.accuracy) * 40 * (Math.random() - 0.5);
  const estimatedQualityScore = Math.max(0, Math.min(100, estimatedScoreBase + estimatedScoreNoise));
  const estimatedGrade = determineQualityGrade(estimatedQualityScore);

  let recommendation: 'dispatch' | 'improve' | 'recall' = 'dispatch';
  if (defectRate > 0.3 || estimatedQualityScore < 30) {
    recommendation = 'recall';
  } else if (defectRate > 0.15 || estimatedQualityScore < 50) {
    recommendation = 'improve';
  }

  return {
    sampled,
    defectRate: Math.round(defectRate * 100) / 100,
    estimatedGrade,
    estimatedQualityScore: Math.round(estimatedQualityScore * 10) / 10,
    recommendation,
    costSpent: config.cost,
  };
}

function deriveSampleQuality(qualityScore: number, rand: number): InspectSample['quality'] {
  if (qualityScore >= 80) {
    if (rand < 0.5) return 'perfect';
    if (rand < 0.9) return 'good';
    if (rand < 0.98) return 'normal';
    return 'defective';
  }
  if (qualityScore >= 60) {
    if (rand < 0.25) return 'perfect';
    if (rand < 0.7) return 'good';
    if (rand < 0.92) return 'normal';
    return 'defective';
  }
  if (qualityScore >= 40) {
    if (rand < 0.1) return 'perfect';
    if (rand < 0.4) return 'good';
    if (rand < 0.8) return 'normal';
    return 'defective';
  }
  if (rand < 0.03) return 'perfect';
  if (rand < 0.15) return 'good';
  if (rand < 0.55) return 'normal';
  return 'defective';
}

function randomQuality(): InspectSample['quality'] {
  const r = Math.random();
  if (r < INSPECTION_CONFIG.QUALITY_PERFECT_CHANCE) return 'perfect';
  if (r < INSPECTION_CONFIG.QUALITY_PERFECT_CHANCE + INSPECTION_CONFIG.QUALITY_GOOD_CHANCE) return 'good';
  if (r < INSPECTION_CONFIG.QUALITY_PERFECT_CHANCE + INSPECTION_CONFIG.QUALITY_GOOD_CHANCE + INSPECTION_CONFIG.QUALITY_NORMAL_CHANCE) return 'normal';
  return 'defective';
}

export function getQualityGradeColor(grade: QualityGrade): string {
  return QUALITY_GRADE_CONFIG[grade].color;
}

export function getQualityGradeEmoji(grade: QualityGrade): string {
  return QUALITY_GRADE_CONFIG[grade].emoji;
}

export function getQualityGradeDescription(grade: QualityGrade): string {
  return QUALITY_GRADE_CONFIG[grade].description;
}

export function getSampleQualityInfo(quality: InspectSample['quality']): { label: string; color: string; emoji: string } {
  switch (quality) {
    case 'perfect': return { label: '完美', color: '#FF1493', emoji: '✨' };
    case 'good': return { label: '良好', color: '#4D96FF', emoji: '💙' };
    case 'normal': return { label: '一般', color: '#FF9F43', emoji: '🟠' };
    case 'defective': return { label: '瑕疵', color: '#FF4757', emoji: '💢' };
  }
}
