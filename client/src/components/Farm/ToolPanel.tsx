/**
 * 阳光牧场 - 底部工具栏
 * 固定底部，显示所有农事工具
 */
import React from 'react';
import { useGameStore } from '../../stores/gameStore';

// 工具定义
const TOOLS = [
  { id: 'plow', name: '翻地', emoji: '⛏️' },
  { id: 'plant', name: '播种', emoji: '🌱' },
  { id: 'water', name: '浇水', emoji: '💧' },
  { id: 'fertilize', name: '施肥', emoji: '💊' },
  { id: 'harvest', name: '收获', emoji: '🧺' },
  { id: 'pest', name: '除虫', emoji: '🧴' },
  { id: 'weed', name: '除草', emoji: '✂️' },
];

const ToolPanel: React.FC = () => {
  const { selectedTool, selectedSeed, selectTool, selectSeed, inventory, currentView } = useGameStore();

  // 好友农场模式不显示工具栏
  if (currentView === 'friend_farm') return null;

  // 从背包筛选种子
  const seeds = inventory.filter((item: any) => item.type === 'seed' || item.category === 'seed');

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40">
      {/* 种子选择条 (播种工具选中时显示) */}
      {selectedTool === 'plant' && (
        <div className="bg-white/95 backdrop-blur border-t border-gray-200 px-4 py-2 shadow-lg">
          <div className="flex items-center gap-2 overflow-x-auto max-w-4xl mx-auto">
            <span className="text-sm text-gray-600 whitespace-nowrap">选择种子:</span>
            {seeds.length === 0 ? (
              <span className="text-sm text-gray-400">背包里没有种子，去商店购买吧！</span>
            ) : (
              seeds.map((seed: any) => (
                <button
                  key={seed.item_id || seed.id}
                  className={`
                    flex items-center gap-1 px-3 py-1.5 rounded-full text-sm whitespace-nowrap
                    transition-all border
                    ${selectedSeed === (seed.item_id || seed.id)
                      ? 'bg-green-100 border-green-500 text-green-800'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }
                  `}
                  onClick={() => selectSeed(seed.item_id || seed.id)}
                >
                  <span>{seed.emoji || '🌱'}</span>
                  <span>{seed.name}</span>
                  <span className="text-xs text-gray-500">x{seed.quantity || seed.count || 0}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* 工具栏主体 */}
      <div className="bg-white/95 backdrop-blur border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.1)]">
        <div className="flex items-center justify-center gap-1 sm:gap-2 px-4 py-2 max-w-4xl mx-auto">
          {TOOLS.map((tool) => (
            <button
              key={tool.id}
              className={`
                flex flex-col items-center justify-center
                w-12 h-12 sm:w-14 sm:h-14 rounded-xl
                transition-all duration-200
                ${selectedTool === tool.id
                  ? 'bg-green-500 text-white scale-110 shadow-lg shadow-green-300/50'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
                }
              `}
              onClick={() => selectTool(tool.id)}
              title={tool.name}
            >
              <span className="text-xl sm:text-2xl">{tool.emoji}</span>
              <span className="text-[10px] sm:text-xs mt-0.5 font-medium">{tool.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ToolPanel;
