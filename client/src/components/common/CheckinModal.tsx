import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { useGameStore } from '../../stores/gameStore';
import { api } from '../../services/api';

/**
 * 每日签到弹窗组件
 * 居中弹窗，包含7天签到格子和签到动画
 */
const CheckinModal: React.FC = () => {
  const { showCheckin, togglePanel, player, addToast } = useGameStore();
  // 签到数据
  const [checkinData, setCheckinData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  // 签到成功动画状态
  const [showAnimation, setShowAnimation] = useState(false);
  const [animReward, setAnimReward] = useState<{ coins: number; exp: number } | null>(null);

  // 关闭弹窗
  const handleClose = () => {
    togglePanel('showCheckin');
  };

  // 加载签到数据
  const fetchCheckinData = async () => {
    setLoading(true);
    try {
      // 尝试获取签到数据，如果没有专门的API就用getPlayer
      const data = await api.getPlayer();
      setCheckinData(data?.checkin || data?.check_in || data);
    } catch (error: any) {
      addToast('加载签到数据失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showCheckin) {
      fetchCheckinData();
    }
  }, [showCheckin]);

  // 执行签到
  const handleCheckin = async () => {
    setChecking(true);
    try {
      const result = await api.checkin();
      const coins = result?.coins || result?.reward?.coins || 10;
      const exp = result?.exp || result?.reward?.exp || 5;

      // 显示签到成功动画
      setAnimReward({ coins, exp });
      setShowAnimation(true);
      addToast(`签到成功！获得 ${coins}金币 和 ${exp}经验`, 'success');

      // 动画结束后隐藏
      setTimeout(() => {
        setShowAnimation(false);
        fetchCheckinData(); // 刷新数据
      }, 2000);
    } catch (error: any) {
      const msg = error?.response?.data?.message || error?.message || '签到失败';
      addToast(msg, 'error');
    } finally {
      setChecking(false);
    }
  };

  // 判断今天是否已签到
  const isCheckedIn = checkinData?.checked_in || checkinData?.checkedIn || checkinData?.today_checked;
  // 当前连续签到天数
  const currentStreak = checkinData?.streak || checkinData?.continuous_days || 0;
  // 签到奖励配置
  const rewards = checkinData?.rewards || [
    { day: 1, coins: 10, exp: 5 },
    { day: 2, coins: 15, exp: 8 },
    { day: 3, coins: 20, exp: 10 },
    { day: 4, coins: 25, exp: 12 },
    { day: 5, coins: 30, exp: 15 },
    { day: 6, coins: 40, exp: 20 },
    { day: 7, coins: 50, exp: 25 },
  ];

  // 判断某天的签到状态
  const getDayStatus = (dayIndex: number) => {
    // dayIndex: 0-6 对应第1-7天
    if (dayIndex < currentStreak % 7 || (currentStreak > 0 && currentStreak % 7 === 0)) {
      if (currentStreak % 7 === 0 && dayIndex < 7) {
        return 'checked'; // 全部签满
      }
      if (dayIndex < currentStreak % 7) {
        return 'checked';
      }
    }
    if (dayIndex === currentStreak % 7 && !isCheckedIn) {
      return 'today'; // 今天待签
    }
    if (dayIndex === currentStreak % 7 && isCheckedIn) {
      return 'checked'; // 今天已签
    }
    return 'future'; // 未来
  };

  return (
    <Modal isOpen={showCheckin} onClose={handleClose} title="📅 每日签到" width="max-w-md">
      {/* 连续签到天数 */}
      <div className="text-center mb-4">
        <p className="text-gray-600">
          连续签到 <span className="text-2xl font-bold text-green-600">{currentStreak}</span> 天
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400">
          <span className="animate-pulse">加载中...</span>
        </div>
      ) : (
        <>
          {/* 7天签到格子 */}
          <div className="grid grid-cols-7 gap-2 mb-6">
            {rewards.map((reward: any, idx: number) => {
              const status = getDayStatus(idx);
              return (
                <div
                  key={idx}
                  className={`relative flex flex-col items-center p-2 rounded-xl border-2 transition-all ${
                    status === 'checked'
                      ? 'bg-green-50 border-green-300'
                      : status === 'today'
                      ? 'bg-yellow-50 border-yellow-400 shadow-md'
                      : 'bg-gray-50 border-gray-200 opacity-60'
                  }`}
                >
                  {/* 天数 */}
                  <span className="text-xs text-gray-500 mb-1">第{idx + 1}天</span>

                  {/* 状态图标 */}
                  <div className="text-xl mb-1">
                    {status === 'checked' ? '✅' : status === 'today' ? '🎁' : '🔒'}
                  </div>

                  {/* 奖励 */}
                  <div className="text-[10px] text-gray-500 text-center leading-tight">
                    <div>💰{reward.coins}</div>
                    <div>⭐{reward.exp}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 签到按钮 */}
          <div className="flex justify-center">
            {isCheckedIn ? (
              <div className="px-8 py-3 rounded-xl bg-gray-200 text-gray-500 font-bold cursor-not-allowed">
                ✅ 今日已签到
              </div>
            ) : (
              <button
                onClick={handleCheckin}
                disabled={checking}
                className={`px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all ${
                  checking
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 hover:shadow-xl hover:scale-105'
                }`}
              >
                {checking ? '签到中...' : '🎯 立即签到'}
              </button>
            )}
          </div>

          {/* 签到成功动画 */}
          {showAnimation && animReward && (
            <div className="fixed inset-0 z-[70] flex items-center justify-center pointer-events-none">
              <div className="text-center animate-[flyUp_2s_ease-out_forwards]">
                <div className="text-6xl mb-2">🎉</div>
                <div className="text-2xl font-bold text-yellow-600 bg-white/90 px-6 py-3 rounded-xl shadow-xl">
                  +{animReward.coins}💰 +{animReward.exp}⭐
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* 自定义动画样式 */}
      <style>{`
        @keyframes flyUp {
          0% {
            opacity: 1;
            transform: translateY(0) scale(0.5);
          }
          50% {
            opacity: 1;
            transform: translateY(-30px) scale(1.1);
          }
          100% {
            opacity: 0;
            transform: translateY(-80px) scale(1);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </Modal>
  );
};

export default CheckinModal;
