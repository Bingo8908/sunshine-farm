/**
 * 阳光牧场 - 成就面板 (占位)
 */
import React from 'react';

const AchievementsPanel: React.FC = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl p-8 w-[90%] max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-center mb-4">🏆 成就系统</h2>
        <p className="text-center text-gray-500">开发中...</p>
      </div>
    </div>
  );
};

export default AchievementsPanel;
