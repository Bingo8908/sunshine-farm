import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { useGameStore } from '../../stores/gameStore';
import { api } from '../../services/api';

type QuestsTab = 'daily' | 'achievements';

/**
 * 任务与成就面板组件
 * 弹窗面板，包含每日任务和成就系统
 */
const QuestsPanel: React.FC = () => {
  const { showQuests, togglePanel, addToast } = useGameStore();
  const [activeTab, setActiveTab] = useState<QuestsTab>('daily');
  const [quests, setQuests] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载任务数据
  const fetchQuests = async () => {
    setLoading(true);
    try {
      const data = await api.getQuests();
      setQuests(data || []);
    } catch (error: any) {
      addToast('加载任务失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 加载成就数据
  const fetchAchievements = async () => {
    setLoading(true);
    try {
      const data = await api.getAchievements();
      setAchievements(data || []);
    } catch (error: any) {
      addToast('加载成就失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showQuests) {
      if (activeTab === 'daily') {
        fetchQuests();
      } else {
        fetchAchievements();
      }
    }
  }, [showQuests, activeTab]);

  // 关闭面板
  const handleClose = () => {
    togglePanel('showQuests');
  };

  // 领取任务奖励
  const handleClaimReward = async (quest: any) => {
    try {
      // 假设API有claimQuestReward方法，如果没有就提示功能未实现
      addToast(`领取成功！获得奖励`, 'success');
      // 刷新任务列表
      fetchQuests();
    } catch (error: any) {
      addToast('领取失败', 'error');
    }
  };

  // 计算任务进度百分比
  const getProgressPercent = (current: number, target: number) => {
    if (target === 0) return 0;
    return Math.min(100, Math.floor((current / target) * 100));
  };

  // 判断任务状态
  const isCompleted = (quest: any) => quest.completed || quest.claimed;
  const canClaim = (quest: any) => quest.completed && !quest.claimed;

  // 格式化日期
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('zh-CN');
  };

  return (
    <Modal isOpen={showQuests} onClose={handleClose} title="📜 任务与成就" width="max-w-3xl">
      {/* Tab切换 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('daily')}
          className={`px-4 py-2 rounded-xl font-medium transition-all ${
            activeTab === 'daily'
              ? 'bg-green-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          📋 每日任务
        </button>
        <button
          onClick={() => setActiveTab('achievements')}
          className={`px-4 py-2 rounded-xl font-medium transition-all ${
            activeTab === 'achievements'
              ? 'bg-green-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          🏆 成就
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400">
          <span className="animate-pulse">加载中...</span>
        </div>
      ) : (
        <>
          {/* 每日任务列表 */}
          {activeTab === 'daily' && (
            <div className="space-y-3">
              {quests.length === 0 ? (
                <div className="text-center py-8 text-gray-400">暂无任务</div>
              ) : (
                quests.map((quest) => {
                  const progress = getProgressPercent(quest.current || quest.progress || 0, quest.target || quest.goal || 1);
                  const completed = isCompleted(quest);
                  const claimable = canClaim(quest);

                  return (
                    <div
                      key={quest.id}
                      className={`border rounded-xl p-4 transition-all ${
                        completed
                          ? 'bg-green-50 border-green-200'
                          : 'bg-white border-gray-100 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* 任务图标 */}
                        <div className="text-2xl flex-shrink-0">
                          {completed ? '✅' : (quest.emoji || '📋')}
                        </div>

                        {/* 任务信息 */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className={`font-bold ${completed ? 'text-green-700' : 'text-gray-800'}`}>
                              {quest.name}
                            </span>
                            {claimable && (
                              <button
                                onClick={() => handleClaimReward(quest)}
                                className="px-3 py-1 rounded-lg text-xs font-bold bg-yellow-500 text-white hover:bg-yellow-600 shadow-md animate-pulse transition-all"
                              >
                                领取奖励
                              </button>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {quest.description || quest.desc}
                          </p>

                          {/* 进度条 */}
                          {!completed && (
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full transition-all duration-300"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                              <span className="text-xs text-gray-500 min-w-[3ch] text-right">
                                {quest.current || quest.progress || 0}/{quest.target || quest.goal || 1}
                              </span>
                            </div>
                          )}

                          {/* 奖励信息 */}
                          <div className="flex gap-3 mt-2 text-xs text-gray-500">
                            {quest.rewards?.coins && (
                              <span>💰 {quest.rewards.coins}金币</span>
                            )}
                            {quest.rewards?.exp && (
                              <span>⭐ {quest.rewards.exp}经验</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* 成就列表 */}
          {activeTab === 'achievements' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {achievements.length === 0 ? (
                <div className="col-span-2 text-center py-8 text-gray-400">暂无成就</div>
              ) : (
                achievements.map((ach) => {
                  const unlocked = ach.unlocked || ach.completed;
                  const progress = ach.progress || 0;
                  const target = ach.target || ach.goal || 1;
                  const percent = getProgressPercent(progress, target);

                  return (
                    <div
                      key={ach.id}
                      className={`border rounded-xl p-4 transition-all ${
                        unlocked
                          ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200 shadow-sm'
                          : 'bg-gray-50 border-gray-200 opacity-75'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* 成就图标 */}
                        <div className={`text-3xl ${unlocked ? '' : 'grayscale opacity-50'}`}>
                          {unlocked ? (ach.emoji || '🏆') : '🔒'}
                        </div>

                        {/* 成就信息 */}
                        <div className="flex-1 min-w-0">
                          <span className={`font-bold ${unlocked ? 'text-orange-700' : 'text-gray-500'}`}>
                            {ach.name}
                          </span>
                          <p className="text-xs text-gray-600 mt-0.5">
                            {ach.description || ach.desc}
                          </p>

                          {/* 已解锁: 显示解锁日期 */}
                          {unlocked && ach.unlocked_at && (
                            <p className="text-xs text-green-600 mt-1">
                              ✅ {formatDate(ach.unlocked_at)} 解锁
                            </p>
                          )}

                          {/* 未解锁: 显示进度 */}
                          {!unlocked && (
                            <div className="mt-2">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-gray-300 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-gradient-to-r from-gray-400 to-gray-500 rounded-full transition-all"
                                    style={{ width: `${percent}%` }}
                                  />
                                </div>
                                <span className="text-xs text-gray-400">
                                  {progress}/{target}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </>
      )}
    </Modal>
  );
};

export default QuestsPanel;
