/**
 * 阳光牧场 - 地块组件
 * 显示单个地块的视觉状态
 */
import React, { useState } from 'react';
import type { Plot } from '../../stores/gameStore';
import { CROPS } from '../../shared/gameConfig';

interface PlotTileProps {
  plot: Plot;
  onClick: () => void;
  currentTool: string | null;
  isSelected: boolean;
}

// 获取作物emoji
const getCropEmoji = (cropId: string | null, stage: number): string => {
  if (!cropId) return '';
  const crop = CROPS[cropId];
  if (!crop) return '🌱';
  
  // 根据生长阶段显示不同大小
  if (stage <= 1) return '🌱';
  if (stage <= 2) return '🌿';
  return crop.emoji;
};

const PlotTile: React.FC<PlotTileProps> = ({ plot, onClick, currentTool, isSelected }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  // 根据地块状态获取样式
  const getStatusStyles = (): string => {
    switch (plot.status) {
      case 'empty':
        return 'border-2 border-dashed border-amber-700 bg-amber-100 hover:bg-amber-200';
      case 'plowed':
        return 'border-2 border-amber-900 bg-amber-800';
      case 'seeded':
      case 'growing':
        return 'border-2 border-green-500 bg-green-50';
      case 'ripe':
        return 'border-2 border-yellow-400 bg-yellow-50 animate-pulse shadow-lg shadow-yellow-300/50';
      case 'withered':
        return 'border-2 border-gray-400 bg-gray-200';
      default:
        return 'border-2 border-gray-300 bg-gray-100';
    }
  };

  // 获取作物emoji
  const cropEmoji = getCropEmoji(plot.crop_id, plot.current_stage);
  const cropName = plot.crop_id ? (CROPS[plot.crop_id]?.name || '未知') : '';

  return (
    <div
      className={`
        relative w-full aspect-square rounded-lg cursor-pointer
        transition-all duration-200 flex flex-col items-center justify-center
        select-none overflow-hidden
        ${getStatusStyles()}
        ${isSelected ? 'ring-2 ring-blue-500 scale-105' : ''}
        ${currentTool ? 'hover:scale-105' : ''}
      `}
      onClick={onClick}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* 翻地纹理 */}
      {plot.status === 'plowed' && (
        <div className="absolute inset-0 opacity-30">
          <div className="w-full h-full" style={{
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(0,0,0,0.1) 4px, rgba(0,0,0,0.1) 8px)',
          }} />
        </div>
      )}

      {/* 杂草角标 (左上角) */}
      {plot.has_weed && (
        <div className="absolute top-1 left-1 text-sm z-10">
          🌿
        </div>
      )}

      {/* 虫害角标 (右上角) */}
      {plot.has_pest && (
        <div className="absolute top-1 right-1 z-10">
          <span className="relative">
            <span className="text-sm">🐛</span>
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
          </span>
        </div>
      )}

      {/* 已浇水标记 */}
      {plot.watered && (
        <div className="absolute bottom-1 right-1 text-xs opacity-60">
          💧
        </div>
      )}

      {/* 作物emoji */}
      {(plot.status === 'growing' || plot.status === 'seeded' || plot.status === 'ripe') && (
        <div className={`text-2xl sm:text-3xl ${plot.status === 'ripe' ? 'animate-bounce' : ''}`}>
          {plot.status === 'ripe' ? cropEmoji : cropEmoji}
        </div>
      )}

      {/* 枯萎图标 */}
      {plot.status === 'withered' && (
        <div className="text-2xl sm:text-3xl opacity-60">
          🥀
        </div>
      )}

      {/* 空地块图标 */}
      {plot.status === 'empty' && (
        <div className="text-xl opacity-40">
          ⬜
        </div>
      )}

      {/* 生长进度条 */}
      {(plot.status === 'growing' || plot.status === 'seeded') && (
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-200 rounded-b-lg overflow-hidden">
          <div
            className="h-full bg-green-500 transition-all duration-500"
            style={{ width: `${plot.growth_progress}%` }}
          />
        </div>
      )}

      {/* 成熟可收获次数 */}
      {plot.status === 'ripe' && plot.harvest_remaining > 1 && (
        <div className="absolute bottom-1 left-1 text-xs bg-yellow-500 text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
          {plot.harvest_remaining}
        </div>
      )}

      {/* 详细信息tooltip */}
      {showTooltip && plot.status !== 'empty' && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg whitespace-nowrap z-50 pointer-events-none">
          <div className="font-bold">{cropName || '翻好的地'}</div>
          {plot.crop_id && (
            <>
              <div>状态: {
                plot.status === 'plowed' ? '已翻地' :
                plot.status === 'seeded' ? '已播种' :
                plot.status === 'growing' ? `生长中 ${Math.round(plot.growth_progress)}%` :
                plot.status === 'ripe' ? '可收获 🎉' :
                plot.status === 'withered' ? '已枯萎' : plot.status
              }</div>
              {plot.has_pest && <div className="text-red-400">⚠️ 有害虫</div>}
              {plot.has_weed && <div className="text-yellow-400">⚠️ 有杂草</div>}
            </>
          )}
          {/* tooltip箭头 */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
        </div>
      )}
    </div>
  );
};

export default PlotTile;
