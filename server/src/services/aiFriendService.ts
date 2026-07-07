// 阳光牧场 - AI好友服务
import { AI_FRIENDS, CROPS, GAME_CONSTANTS } from '../config';

// 好友农场缓存
interface FriendFarmCache {
  plots: any[];
  lastUpdate: number;
}

const farmCache: Record<string, FriendFarmCache> = {};

// 生成好友农场
export function generateFriendFarm(friendId: string): any[] {
  const friend = AI_FRIENDS.find(f => f.id === friendId);
  if (!friend) return [];

  // 检查缓存
  const cached = farmCache[friendId];
  const now = Math.floor(Date.now() / 1000);
  
  if (cached && (now - cached.lastUpdate) < GAME_CONSTANTS.FRIEND_FARM_REFRESH) {
    return cached.plots;
  }

  // 生成新的农场数据
  const plotCount = 6 + Math.floor(Math.random() * 7); // 6-12块地
  const plots = [];

  // 获取好友可种植的作物
  const availableCrops = Object.values(CROPS).filter(c => c.levelRequired <= friend.level);

  for (let i = 0; i < plotCount; i++) {
    // 随机决定地块状态
    const statusRand = Math.random();
    
    if (statusRand < 0.2) {
      // 20%概率：空地
      plots.push({
        plot_index: i,
        status: 'empty',
        crop_id: null,
        planted_at: null,
        current_stage: 0,
        harvest_remaining: 0,
        watered: 0,
        has_pest: 0,
        has_weed: 0,
        guard_dog_active: 0
      });
    } else if (statusRand < 0.3) {
      // 10%概率：已翻地
      plots.push({
        plot_index: i,
        status: 'plowed',
        crop_id: null,
        planted_at: null,
        current_stage: 0,
        harvest_remaining: 0,
        watered: 0,
        has_pest: 0,
        has_weed: 0,
        guard_dog_active: 0
      });
    } else {
      // 70%概率：种植作物
      const crop = availableCrops[Math.floor(Math.random() * availableCrops.length)];
      const cropRand = Math.random();
      
      let plantedAt, status, stage, harvestRemaining;
      
      if (cropRand < 0.3) {
        // 30%：正在生长
        const growthProgress = Math.random();
        const elapsed = Math.floor(crop.growthStages * crop.growthTime * growthProgress);
        plantedAt = now - elapsed;
        status = 'growing';
        stage = Math.floor(growthProgress * (crop.growthStages - 1));
        harvestRemaining = crop.harvestCount;
      } else if (cropRand < 0.8) {
        // 50%：已成熟可收获
        plantedAt = now - (crop.growthStages * crop.growthTime) - Math.floor(Math.random() * 300);
        status = 'ripe';
        stage = crop.growthStages - 1;
        harvestRemaining = crop.harvestCount;
      } else {
        // 20%：刚播种
        plantedAt = now - Math.floor(Math.random() * crop.growthTime);
        status = 'seeded';
        stage = 0;
        harvestRemaining = crop.harvestCount;
      }

      // 随机添加虫害或杂草
      const hasPest = Math.random() < 0.15 ? 1 : 0;
      const hasWeed = Math.random() < 0.15 ? 1 : 0;

      plots.push({
        plot_index: i,
        status,
        crop_id: crop.id,
        planted_at: plantedAt,
        current_stage: stage,
        harvest_remaining: harvestRemaining,
        watered: Math.random() < 0.5 ? 1 : 0,
        has_pest: hasPest,
        has_weed: hasWeed,
        guard_dog_active: friend.dogActive && status !== 'empty' ? 1 : 0
      });
    }
  }

  // 缓存农场数据
  farmCache[friendId] = {
    plots,
    lastUpdate: now
  };

  return plots;
}

// 清除缓存（用于强制刷新）
export function clearFriendFarmCache(friendId?: string): void {
  if (friendId) {
    delete farmCache[friendId];
  } else {
    for (const key in farmCache) {
      delete farmCache[key];
    }
  }
}
