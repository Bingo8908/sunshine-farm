/**
 * 阳光牧场 - 应用入口组件
 * 整合所有子组件，管理游戏生命周期
 */
import React, { useEffect } from 'react';
import TopBar from './components/HUD/TopBar';
import Toast from './components/HUD/Toast';
import FarmGrid from './components/Farm/FarmGrid';
import ToolPanel from './components/Farm/ToolPanel';

// 占位面板组件
import ShopPanel from './components/Shop/ShopPanel';
import InventoryPanel from './components/Inventory/InventoryPanel';
import FriendsPanel from './components/Friends/FriendsPanel';
import QuestsPanel from './components/Quests/QuestsPanel';
import AchievementsPanel from './components/Achievements/AchievementsPanel';
import NotificationsPanel from './components/Notifications/NotificationsPanel';
import CheckinPanel from './components/Checkin/CheckinPanel';
import LeaderboardPanel from './components/Leaderboard/LeaderboardPanel';

import { useGameStore } from './stores/gameStore';

const App: React.FC = () => {
  const {
    loading,
    loadGameData,
    refreshFarm,
    showShop,
    showInventory,
    showFriends,
    showQuests,
    showAchievements,
    showNotifications,
    showCheckin,
    showLeaderboard,
  } = useGameStore();

  // 加载游戏初始数据
  useEffect(() => {
    loadGameData();
  }, [loadGameData]);

  // 每10秒刷新地块状态
  useEffect(() => {
    const interval = setInterval(() => {
      refreshFarm();
    }, 10000);

    return () => clearInterval(interval);
  }, [refreshFarm]);

  // 全屏加载画面
  if (loading) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-green-100 to-green-200">
        <div className="text-6xl mb-6 animate-bounce">🌻</div>
        <h1 className="text-2xl font-bold text-green-800 mb-2">阳光牧场</h1>
        <div className="flex items-center gap-2 text-green-600">
          <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
          <span>加载中...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-green-50 to-green-100">
      {/* 顶部信息栏 */}
      <TopBar />

      {/* 天气覆盖层占位 (后续可扩展) */}
      {/* <WeatherOverlay /> */}

      {/* 农场网格 */}
      <FarmGrid />

      {/* 底部工具栏 */}
      <ToolPanel />

      {/* Toast消息提示 */}
      <Toast />

      {/* 条件渲染面板 */}
      {showShop && <ShopPanel />}
      {showInventory && <InventoryPanel />}
      {showFriends && <FriendsPanel />}
      {showQuests && <QuestsPanel />}
      {showAchievements && <AchievementsPanel />}
      {showNotifications && <NotificationsPanel />}
      {showCheckin && <CheckinPanel />}
      {showLeaderboard && <LeaderboardPanel />}
    </div>
  );
};

export default App;
