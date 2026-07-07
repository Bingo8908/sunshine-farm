/**
 * 阳光牧场 - 农场网格组件
 * 6列CSS Grid布局，显示所有地块
 */
import React from 'react';
import PlotTile from './PlotTile';
import { useGameStore } from '../../stores/gameStore';

const FarmGrid: React.FC = () => {
  const {
    plots,
    friendFarm,
    currentView,
    currentFriendId,
    selectedTool,
    handlePlotClick,
    addToast,
  } = useGameStore();

  // 根据视图模式选择显示的地块
  const displayPlots = currentView === 'friend_farm' ? (friendFarm || []) : plots;

  // 最大地块数 (用于显示开垦按钮)
  const maxPlots = 18;

  return (
    <div className="p-4 pb-28 pt-20">
      {/* 好友农场提示 */}
      {currentView === 'friend_farm' && (
        <div className="mb-3 text-center">
          <span className="inline-block px-4 py-1.5 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            👀 正在参观好友的农场 — 点击成熟地块可以偷菜哦！
          </span>
        </div>
      )}

      {/* 农场网格 */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3 max-w-4xl mx-auto">
        {displayPlots.map((plot) => (
          <PlotTile
            key={plot.plot_index}
            plot={plot}
            onClick={() => handlePlotClick(plot.plot_index)}
            currentTool={currentView === 'friend_farm' ? 'steal' : selectedTool}
            isSelected={false}
          />
        ))}

        {/* 空余位置 - 开垦新地按钮 (仅自己农场) */}
        {currentView === 'my_farm' &&
          Array.from({ length: Math.max(0, maxPlots - displayPlots.length) }).map((_, i) => (
            <div
              key={`new-${i}`}
              className="w-full aspect-square rounded-lg border-2 border-dashed border-gray-300 
                         bg-gray-50 flex flex-col items-center justify-center cursor-pointer
                         hover:bg-gray-100 hover:border-gray-400 transition-all opacity-60"
              onClick={() => addToast('升级后解锁更多地块！', 'info')}
            >
              <span className="text-2xl mb-1">🔒</span>
              <span className="text-xs text-gray-500">开垦新地</span>
            </div>
          ))}
      </div>
    </div>
  );
};

export default FarmGrid;
