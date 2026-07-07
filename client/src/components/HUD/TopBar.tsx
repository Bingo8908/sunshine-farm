/**
 * 阳光牧场 - 顶部信息栏
 * 显示玩家信息、经验条、金币、天气和菜单按钮
 */
import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { LEVELS } from '../../shared/gameConfig';

// 获取当前等级所需经验
const getExpRequired = (level: number): number => {
  const levelConfig = LEVELS.find((l) => l.level === level + 1);
  if (!levelConfig) return 99999;
  return levelConfig.expRequired;
};

// 菜单按钮定义
const MENU_BUTTONS = [
  { id: 'shop', emoji: '🏪', name: '商店' },
  { id: 'inventory', emoji: '🎒', name: '背包' },
  { id: 'friends', emoji: '👥', name: '好友' },
  { id: 'quests', emoji: '📜', name: '任务' },
  { id: 'leaderboard', emoji: '🏆', name: '排行' },
  { id: 'notifications', emoji: '✉️', name: '通知' },
  { id: 'checkin', emoji: '📅', name: '签到' },
];

const TopBar: React.FC = () => {
  const { player, weather, togglePanel, currentView, returnToMyFarm } = useGameStore();

  if (!player) return null;

  const expRequired = getExpRequired(player.level);
  const expPercent = Math.min((player.exp / expRequired) * 100, 100);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm">
      {/* 好友农场返回按钮 */}
      {currentView === 'friend_farm' && (
        <div className="bg-blue-50 border-b border-blue-200 px-4 py-1.5 flex items-center justify-center">
          <button
            onClick={returnToMyFarm}
            className="text-sm text-blue-700 hover:text-blue-900 font-medium"
          >
            ← 返回我的农场
          </button>
        </div>
      )}

      <div className="px-3 sm:px-4 py-2">
        {/* 第一行: 玩家信息 + 金币 + 天气 */}
        <div className="flex items-center justify-between mb-1.5">
          {/* 左侧: 玩家信息 */}
          <div className="flex items-center gap-2">
            <span className="text-lg">👤</span>
            <div>
              <span className="font-bold text-sm sm:text-base text-gray-800">{player.name}</span>
              <span className="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">
                Lv.{player.level}
              </span>
            </div>
          </div>

          {/* 右侧: 金币 + 天气 */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-sm font-medium text-yellow-700">
              <span>💰</span>
              <span>{player.coins.toLocaleString()}</span>
            </div>
            {weather && (
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <span>{weather.emoji}</span>
                <span className="hidden sm:inline">{weather.name}</span>
              </div>
            )}
          </div>
        </div>

        {/* 第二行: 经验条 */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-gray-500 whitespace-nowrap">
            XP: {player.exp}/{expRequired}
          </span>
          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-500"
              style={{ width: `${expPercent}%` }}
            />
          </div>
        </div>

        {/* 第三行: 菜单按钮 */}
        <div className="flex items-center justify-center gap-1 sm:gap-1.5">
          {MENU_BUTTONS.map((btn) => (
            <button
              key={btn.id}
              onClick={() => togglePanel(btn.id)}
              className="flex flex-col items-center justify-center w-10 h-10 sm:w-11 sm:h-11 
                         rounded-lg bg-gray-50 hover:bg-gray-100 transition-all
                         active:scale-95 text-xs"
              title={btn.name}
            >
              <span className="text-lg">{btn.emoji}</span>
              <span className="text-[9px] sm:text-[10px] text-gray-600 mt-0.5">{btn.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TopBar;
