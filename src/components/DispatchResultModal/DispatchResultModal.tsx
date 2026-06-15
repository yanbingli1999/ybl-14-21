import useGameStore from '@/store/useGameStore';
import { CANDY_CONFIG } from '@/data/config';
import {
  getQualityGradeColor,
  getQualityGradeEmoji,
  getQualityGradeDescription,
} from '@/engine/qualitySystem';
import { Coins, Star, CheckCircle, XCircle, TrendingUp, TrendingDown, Award, BarChart3, Zap, Sparkles } from 'lucide-react';

export default function DispatchResultModal() {
  const { gamePhase, dispatchResult, nextOrder, closeResult, currentOrder } = useGameStore();

  if (gamePhase !== 'result' || !dispatchResult || !currentOrder) return null;

  const {
    success,
    matchRate,
    reward,
    penalty,
    mismatches,
    correctItems,
    reputationChange,
    baseReward,
    qualityAdjustment,
    qualityMetrics,
    finalReward,
    inspectionResult,
  } = dispatchResult;

  const gradeColor = getQualityGradeColor(qualityAdjustment.grade);
  const gradeEmoji = getQualityGradeEmoji(qualityAdjustment.grade);
  const gradeDesc = getQualityGradeDescription(qualityAdjustment.grade);

  const adjustedBase = Math.floor(baseReward * qualityAdjustment.coinMultiplier);
  const discountAmount = adjustedBase - Math.floor(adjustedBase * (1 - qualityAdjustment.stationDiscountRate));
  const qualityDelta = finalReward - baseReward;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div
        className={`rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden transform animate-bounce-in
          ${success ? 'bg-gradient-to-br from-green-400 to-emerald-600' : 'bg-gradient-to-br from-red-400 to-rose-600'}`}
      >
        <div className="p-6 text-center">
          <div className="text-6xl mb-4">
            {success ? '🎉' : '😅'}
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">
            {success ? '发车成功！' : '有点小差错...'}
          </h2>
          <p className="text-white/80 text-sm">
            {success ? '糖果已安全送达目的地' : '下次一定能做得更好！'}
          </p>
        </div>

        <div className="bg-white rounded-t-3xl p-6 -mt-2 max-h-[70vh] overflow-y-auto">
          <div className="mb-6 p-4 rounded-2xl border-2 relative overflow-hidden"
            style={{
              borderColor: gradeColor + '40',
              background: `linear-gradient(135deg, ${gradeColor}10, ${gradeColor}05)`,
            }}
          >
            <div className="absolute top-2 right-2 opacity-10 text-6xl">
              {gradeEmoji}
            </div>
            <div className="flex items-center gap-4 relative z-10">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg"
                style={{ backgroundColor: gradeColor }}
              >
                <div className="text-center">
                  <div className="text-2xl">{gradeEmoji}</div>
                  <div className="text-2xl font-black text-white leading-none">{qualityAdjustment.grade}</div>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-4 h-4" style={{ color: gradeColor }} />
                  <span className="font-bold text-gray-800">本次品质评定</span>
                </div>
                <div className="text-sm text-gray-600 mb-2">{gradeDesc}</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${qualityMetrics.qualityScore}%`,
                        backgroundColor: gradeColor,
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold" style={{ color: gradeColor }}>
                    {qualityMetrics.qualityScore}分
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 mt-4 text-center">
              <div className="p-2 bg-white/60 rounded-xl">
                <div className="text-xs text-gray-400 mb-1">平均消除</div>
                <div className="font-bold text-gray-700">{qualityMetrics.avgMatchLength}连</div>
              </div>
              <div className="p-2 bg-white/60 rounded-xl">
                <div className="text-xs text-gray-400 mb-1">最长消除</div>
                <div className="font-bold text-gray-700">{qualityMetrics.maxMatchLength}连</div>
              </div>
              <div className="p-2 bg-white/60 rounded-xl">
                <div className="text-xs text-gray-400 mb-1">最大连击</div>
                <div className="font-bold text-purple-600 flex items-center justify-center gap-1">
                  <Zap className="w-3 h-3" />
                  {qualityMetrics.maxCombo}
                </div>
              </div>
              <div className="p-2 bg-white/60 rounded-xl">
                <div className="text-xs text-gray-400 mb-1">特殊糖</div>
                <div className="font-bold text-pink-600 flex items-center justify-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {qualityMetrics.totalSpecialTriggers}
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6 p-4 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl border border-amber-200">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4 text-amber-600" />
              <span className="font-bold text-amber-800">金币结算明细</span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">基础奖励</span>
                <span className="font-medium text-gray-800">+{baseReward}</span>
              </div>

              {qualityAdjustment.coinMultiplier !== 1.0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    品质倍率 ×{qualityAdjustment.coinMultiplier}
                    {qualityAdjustment.coinMultiplier > 1 && <TrendingUp className="w-3 h-3 inline text-green-500 ml-1" />}
                    {qualityAdjustment.coinMultiplier < 1 && <TrendingDown className="w-3 h-3 inline text-red-500 ml-1" />}
                  </span>
                  <span className={`font-medium ${qualityAdjustment.coinMultiplier > 1 ? 'text-green-600' : 'text-red-600'}`}>
                    {qualityAdjustment.coinMultiplier > 1 ? '+' : ''}{adjustedBase - baseReward}
                  </span>
                </div>
              )}

              {qualityAdjustment.stationDiscountRate > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    车站压价 -{Math.round(qualityAdjustment.stationDiscountRate * 100)}%
                    <TrendingDown className="w-3 h-3 inline text-red-500 ml-1" />
                  </span>
                  <span className="font-medium text-red-600">-{discountAmount}</span>
                </div>
              )}

              {qualityAdjustment.bonusCoins > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    高品质奖励
                    <Sparkles className="w-3 h-3 inline text-amber-500 ml-1" />
                  </span>
                  <span className="font-medium text-amber-600">+{qualityAdjustment.bonusCoins}</span>
                </div>
              )}

              {penalty > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">错装罚金</span>
                  <span className="font-medium text-red-600">-{penalty}</span>
                </div>
              )}

              <div className="pt-2 border-t border-amber-200 flex justify-between items-center">
                <span className="font-bold text-gray-800">最终收益</span>
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${finalReward - penalty >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {finalReward - penalty >= 0 ? '+' : ''}{finalReward - penalty}
                  </span>
                  <Coins className="w-4 h-4 text-yellow-500" />
                  {qualityDelta !== 0 && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${qualityDelta > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      品质{qualityDelta > 0 ? '+' : ''}{qualityDelta}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-8 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-800">
                {Math.round(matchRate * 100)}%
              </div>
              <div className="text-xs text-gray-500">匹配度</div>
            </div>
            <div className="w-px bg-gray-200" />
            <div className="text-center">
              <div className={`text-3xl font-bold ${reward > 0 ? 'text-yellow-500' : 'text-gray-400'}`}>
                +{reward}
              </div>
              <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
                <Coins className="w-3 h-3" />
                奖励
              </div>
            </div>
            <div className="w-px bg-gray-200" />
            <div className="text-center">
              <div className={`text-3xl font-bold ${reputationChange >= 0 ? 'text-purple-500' : 'text-red-500'}`}>
                {reputationChange >= 0 ? '+' : ''}{reputationChange}
              </div>
              <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
                <Star className="w-3 h-3" />
                信誉
              </div>
            </div>
          </div>

          {inspectionResult && (
            <div className="mb-4 p-3 bg-indigo-50 rounded-xl flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-indigo-500 flex-shrink-0" />
              <span className="text-indigo-700">
                本次使用了质检实验室，预估等级 {inspectionResult.estimatedGrade}，实际等级 {qualityAdjustment.grade}
                {inspectionResult.estimatedGrade === qualityAdjustment.grade ? ' ✨ 预测准确！' : ''}
              </span>
            </div>
          )}

          {penalty > 0 && (
            <div className="mb-4 p-3 bg-red-50 rounded-xl flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <span className="text-red-600 text-sm">
                错装罚金: -{penalty} 金币
              </span>
            </div>
          )}

          {correctItems.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-green-500" />
                正确送达
              </h4>
              <div className="flex flex-wrap gap-2">
                {correctItems.map((item, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-lg text-sm"
                  >
                    {CANDY_CONFIG[item.candyType].emoji}
                    {item.quantity}个
                  </span>
                ))}
              </div>
            </div>
          )}

          {mismatches.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                <XCircle className="w-4 h-4 text-red-500" />
                错装或缺货
              </h4>
              <div className="flex flex-wrap gap-2">
                {mismatches.map((item, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-700 rounded-lg text-sm"
                  >
                    {CANDY_CONFIG[item.candyType].emoji}
                    差{item.quantity}个
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={closeResult}
              className="flex-1 py-3 px-4 rounded-xl font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              继续装填
            </button>
            <button
              onClick={nextOrder}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-white transition-all transform hover:scale-105 active:scale-95
                ${success
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                  : 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600'
                }`}
            >
              接下一单
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
