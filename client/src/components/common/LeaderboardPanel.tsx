import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { useGameStore } from '../../stores/gameStore';
import { api } from '../../services/api';

type LeaderboardTab = 'level' | 'coins' | 'harvest';

/**
 * 排行榜面板组件
 * 弹窗面板，包含等级、金币、收获三个排行榜
 */
const LeaderboardPanel: React.FC = () => {
  const { showLeaderboard, togglePanel, player, addToast } = useGameStore();
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('level');
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载排行榜数据
  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const data = await api.getLeaderboard();
      setLeaderboard(data || []);
    } catch (error: any) {
      addToast('加载排行榜失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showLeaderboard) {
      fetchLeaderboard();
    }
  }, [showLeaderboard, activeTab]);

  // 关闭面板
  const handleClose = () => {
    togglePanel('showLeaderboard');
  };

  // 获取排名图标
  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank.toString();
  };

  // 获取当前tab的数值字段
  const getValueField = () => {
    if (activeTab === 'level') return 'level';
    if (activeTab === 'coins') return 'coins';
    return 'harvest';
  };

  // 格式化数值
  const formatValue = (value: number, field: string) => {
    if (field === 'coins') {
      return `💰 ${value.toLocaleString()}`;
    }
    if (field === 'harvest') {
      return `🌾 ${value.toLocaleString()}`;
    }
    return `Lv.${value}`;
  };

  // 判断是否是当前玩家
  const isCurrentPlayer = (item: any) => {
    return item.id === player?.id || item.player_id === player?.id || item.name === player?.name;
  };

  const valueField = getValueField();

  return (
    <Modal isOpen={showLeaderboard} onClose={handleClose} title="🏆 排行榜" width="max-w-2xl">
      {/* Tab切换 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('level')}
          className={`px-4 py-2 rounded-xl font-medium transition-all ${
            activeTab === 'level'
              ? 'bg-green-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          ⭐ 等级
        </button>
        <button
          onClick={() => setActiveTab('coins')}
          className={`px-4 py-2 rounded-xl font-medium transition-all ${
            activeTab === 'coins'
              ? 'bg-green-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          💰 金币
        </button>
        <button
          onClick={() => setActiveTab('harvest')}
          className={`px-4 py-2 rounded-xl font-medium transition-all ${
            activeTab === 'harvest'
              ? 'bg-green-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          🌾 收获
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-gray-400">
          <span className="animate-pulse">加载中...</span>
        </div>
      ) : (
        <div className="space-y-2">
          {leaderboard.length === 0 ? (
            <div className="text-center py-8 text-gray-400">暂无数据</div>
          ) : (
            leaderboard.map((item, idx) => {
              const rank = idx + 1;
              const isMe = isCurrentPlayer(item);
              const value = item[valueField] || 0;

              return (
                <div
                  key={item.id || idx}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    isMe
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300 shadow-sm'
                      : 'bg-white border-gray-100 hover:shadow-sm'
                  }`}
                >
                  {/* 排名 */}
                  <div className={`w-10 h-10 flex items-center justify-center rounded-full font-bold text-lg ${
                    rank <= 3 ? 'text-2xl' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {getRankIcon(rank)}
                  </div>

                  {/* 玩家头像 */}
                  <span className="text-2xl flex-shrink-0">
                    {item.avatar || item.emoji || '👤'}
                  </span>

                  {/* 玩家信息 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold truncate ${isMe ? 'text-orange-700' : 'text-gray-800'}`}>
                        {item.name}
                      </span>
                      {isMe && (
                        <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-medium">
                          我
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 数值 */}
                  <div className={`text-sm font-bold ${
                    rank <= 3 ? 'text-yellow-600' : 'text-gray-600'
                  }`}>
                    {formatValue(value, valueField)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </Modal>
  );
};

export default LeaderboardPanel;
