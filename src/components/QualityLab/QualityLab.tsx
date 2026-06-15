import { useState } from 'react';
import useGameStore from '@/store/useGameStore';
import { INSPECTION_CONFIG, CANDY_CONFIG } from '@/data/config';
import {
  getQualityGradeColor,
  getQualityGradeEmoji,
  getSampleQualityInfo,
} from '@/engine/qualitySystem';
import { FlaskConical, AlertTriangle, TrendingUp, Shield, X, Sparkles, Eye } from 'lucide-react';

export default function QualityLab() {
  const {
    profile,
    matchHistory,
    maxCombo,
    specialTriggerCount,
    inspectionResult,
    performQualityInspection,
    clearInspection,
    train,
    gamePhase,
  } = useGameStore();

  const [showLab, setShowLab] = useState(false);
  const [inspecting, setInspecting] = useState(false);

  const totalLoad = train.carriages.reduce((sum, c) => sum + c.currentLoad, 0);
  const canInspect = gamePhase === 'playing' && totalLoad > 0;

  const handleInspect = async (tier: 'basic' | 'premium') => {
    const cost = tier === 'basic' ? INSPECTION_CONFIG.COST_BASIC : INSPECTION_CONFIG.COST_PREMIUM;
    if (profile.coins < cost || !canInspect) return;

    setInspecting(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    const success = performQualityInspection(tier);
    setInspecting(false);
    if (!success) {
      alert('质检失败，请确保有足够金币和已装载糖果！');
    }
  };

  const getRecommendationInfo = (rec: string) => {
    switch (rec) {
      case 'dispatch':
        return { label: '建议发车', color: 'text-green-600', bg: 'bg-green-50', icon: <TrendingUp className="w-4 h-4" /> };
      case 'improve':
        return { label: '建议提升', color: 'text-yellow-600', bg: 'bg-yellow-50', icon: <AlertTriangle className="w-4 h-4" /> };
      case 'recall':
        return { label: '建议重新装填', color: 'text-red-600', bg: 'bg-red-50', icon: <Shield className="w-4 h-4" /> };
      default:
        return { label: '未知', color: 'text-gray-600', bg: 'bg-gray-50', icon: null };
    }
  };

  return (
    <>
      <button
        onClick={() => setShowLab(true)}
        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
      >
        <FlaskConical className="w-5 h-5" />
        质检实验室
      </button>

      {showLab && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-6 text-white relative">
              <button
                onClick={() => setShowLab(false)}
                className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur">
                  <FlaskConical className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">质检实验室</h2>
                  <p className="text-white/80 text-sm">发车前抽样检测糖果品质</p>
                </div>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="mb-6 p-4 bg-indigo-50 rounded-2xl">
                <h3 className="font-bold text-indigo-900 mb-3 flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  当前品质概览
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white rounded-xl p-3 text-center shadow-sm">
                    <div className="text-2xl font-bold text-indigo-600">{matchHistory.length}</div>
                    <div className="text-xs text-gray-500">消除次数</div>
                  </div>
                  <div className="bg-white rounded-xl p-3 text-center shadow-sm">
                    <div className="text-2xl font-bold text-purple-600">{maxCombo}</div>
                    <div className="text-xs text-gray-500">最大连击</div>
                  </div>
                  <div className="bg-white rounded-xl p-3 text-center shadow-sm">
                    <div className="text-2xl font-bold text-pink-600">{specialTriggerCount}</div>
                    <div className="text-xs text-gray-500">特殊糖使用</div>
                  </div>
                  <div className="bg-white rounded-xl p-3 text-center shadow-sm">
                    <div className="text-2xl font-bold text-amber-600">{totalLoad}</div>
                    <div className="text-xs text-gray-500">已装载糖果</div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  选择质检套餐
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => handleInspect('basic')}
                    disabled={!canInspect || profile.coins < INSPECTION_CONFIG.COST_BASIC || inspecting}
                    className="p-5 rounded-2xl border-2 border-gray-200 hover:border-indigo-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-left group"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-lg text-gray-800">基础检测</h4>
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                        💰 {INSPECTION_CONFIG.COST_BASIC}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">抽取{INSPECTION_CONFIG.SAMPLE_COUNT_BASIC}个样本</p>
                    <div className="flex items-center gap-2 text-xs text-indigo-600">
                      <Shield className="w-3 h-3" />
                      准确率约 {Math.round(INSPECTION_CONFIG.ACCURACY_BASIC * 100)}%
                    </div>
                  </button>

                  <button
                    onClick={() => handleInspect('premium')}
                    disabled={!canInspect || profile.coins < INSPECTION_CONFIG.COST_PREMIUM || inspecting}
                    className="p-5 rounded-2xl border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-pink-50 hover:border-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-left group relative overflow-hidden"
                  >
                    <div className="absolute top-2 right-2 px-2 py-0.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs rounded-full font-bold">
                      推荐
                    </div>
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-lg text-purple-800">高级检测</h4>
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                        💰 {INSPECTION_CONFIG.COST_PREMIUM}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">抽取{INSPECTION_CONFIG.SAMPLE_COUNT_PREMIUM}个样本</p>
                    <div className="flex items-center gap-2 text-xs text-purple-600">
                      <Shield className="w-3 h-3" />
                      准确率约 {Math.round(INSPECTION_CONFIG.ACCURACY_PREMIUM * 100)}%
                    </div>
                  </button>
                </div>

                {!canInspect && (
                  <p className="mt-3 text-sm text-red-500 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    请先装载一些糖果后再进行质检
                  </p>
                )}
              </div>

              {inspecting && (
                <div className="mb-6 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl flex items-center justify-center gap-3">
                  <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <span className="font-medium text-indigo-700">质检员正在检测中...</span>
                </div>
              )}

              {inspectionResult && !inspecting && (
                <div className="border-2 border-indigo-200 rounded-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-4 text-white flex justify-between items-center">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      质检报告
                    </h3>
                    <span className="text-sm bg-white/20 px-3 py-1 rounded-full backdrop-blur">
                      花费 {inspectionResult.costSpent} 金币
                    </span>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200">
                        <div className="text-sm text-gray-500 mb-1">预估品质等级</div>
                        <div className="flex items-center gap-2">
                          <span className="text-3xl">
                            {inspectionResult.estimatedGrade ? getQualityGradeEmoji(inspectionResult.estimatedGrade) : '❓'}
                          </span>
                          <div>
                            <span
                              className="text-3xl font-black"
                              style={{
                                color: inspectionResult.estimatedGrade
                                  ? getQualityGradeColor(inspectionResult.estimatedGrade)
                                  : '#999',
                              }}
                            >
                              {inspectionResult.estimatedGrade || '待定'}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 text-sm font-medium text-gray-600">
                          预估分数: {inspectionResult.estimatedQualityScore}/100
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-gradient-to-br from-red-50 to-pink-50 border border-red-200">
                        <div className="text-sm text-gray-500 mb-1">瑕疵率预估</div>
                        <div className="text-4xl font-black text-red-600">
                          {Math.round(inspectionResult.defectRate * 100)}%
                        </div>
                        <div className="mt-3 text-xs text-gray-500">
                          样本数: {inspectionResult.sampled.length} 个
                        </div>
                      </div>
                    </div>

                    {(() => {
                      const rec = getRecommendationInfo(inspectionResult.recommendation);
                      return (
                        <div className={`p-4 rounded-xl ${rec.bg} flex items-center justify-between`}>
                          <div className="flex items-center gap-2">
                            {rec.icon}
                            <span className={`font-bold ${rec.color}`}>{rec.label}</span>
                          </div>
                          {inspectionResult.recommendation === 'dispatch' && (
                            <span className="text-xs text-gray-500">预估能获得不错的金币收益</span>
                          )}
                          {inspectionResult.recommendation === 'improve' && (
                            <span className="text-xs text-gray-500">尝试更多连击和长消除提升品质</span>
                          )}
                          {inspectionResult.recommendation === 'recall' && (
                            <span className="text-xs text-gray-500">不建议现在发车，可能被严重压价</span>
                          )}
                        </div>
                      );
                    })()}

                    <div>
                      <h4 className="font-bold text-gray-700 mb-2 text-sm">抽样详情</h4>
                      <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
                        {inspectionResult.sampled.map(sample => {
                          const info = getSampleQualityInfo(sample.quality);
                          return (
                            <div
                              key={sample.id}
                              className="aspect-square rounded-xl flex flex-col items-center justify-center border-2 transition-transform hover:scale-110"
                              style={{
                                backgroundColor: info.color + '15',
                                borderColor: info.color + '40',
                              }}
                              title={`${CANDY_CONFIG[sample.candyType]?.name || sample.candyType} - ${info.label}`}
                            >
                              <span className="text-xl leading-none">
                                {CANDY_CONFIG[sample.candyType]?.emoji || '🍬'}
                              </span>
                              <span className="text-xs mt-0.5" style={{ color: info.color }}>
                                {info.emoji}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        {(['perfect', 'good', 'normal', 'defective'] as const).map(q => {
                          const info = getSampleQualityInfo(q);
                          const count = inspectionResult.sampled.filter(s => s.quality === q).length;
                          return (
                            <span
                              key={q}
                              className="px-2 py-1 rounded-full"
                              style={{
                                backgroundColor: info.color + '20',
                                color: info.color,
                              }}
                            >
                              {info.emoji} {info.label}: {count}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      onClick={clearInspection}
                      className="w-full py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
                    >
                      清除报告（可再次质检）
                    </button>
                  </div>
                </div>
              )}

              {!inspectionResult && !inspecting && (
                <div className="p-6 bg-gray-50 rounded-2xl text-center">
                  <div className="text-5xl mb-3">🔬</div>
                  <p className="text-gray-500">选择质检套餐开始检测</p>
                  <p className="text-xs text-gray-400 mt-2">高品质糖果能获得额外金币，低品质可能被车站压价</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
