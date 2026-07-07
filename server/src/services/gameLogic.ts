// 阳光牧场 - 游戏逻辑服务
import { CROPS, LEVELS, GAME_CONSTANTS } from '../config';

// 计算生长阶段
export function calculateGrowthStage(cropId: string, plantedAt: number): { stage: number; progress: number; timeLeft: number } {
  const crop = CROPS[cropId];
  if (!crop) return { stage: 0, progress: 0, timeLeft: 0 };

  const now = Math.floor(Date.now() / 1000);
  const elapsed = now - plantedAt;
  const totalGrowthTime = crop.growthStages * crop.growthTime;

  // 计算当前阶段
  const stage = Math.min(Math.floor(elapsed / crop.growthTime), crop.growthStages - 1);
  
  // 计算当前阶段进度百分比
  const stageElapsed = elapsed - (stage * crop.growthTime);
  const progress = Math.min((stageElapsed / crop.growthTime) * 100, 100);
  
  // 计算剩余时间
  const timeLeft = Math.max(totalGrowthTime - elapsed, 0);

  return { stage, progress, timeLeft };
}

// 判断是否可以收获
export function canHarvest(plot: any): boolean {
  if (!plot.crop_id || !plot.planted_at) return false;
  
  const crop = CROPS[plot.crop_id];
  if (!crop) return false;

  const { stage } = calculateGrowthStage(plot.crop_id, plot.planted_at);
  
  // 达到最后阶段且还有收获次数
  return stage >= crop.growthStages - 1 && plot.harvest_remaining > 0;
}

// 计算偷菜数量
export function calculateStealAmount(plot: any): number {
  if (!canHarvest(plot)) return 0;
  
  // 随机偷取10%-30%的产量
  const stealPercent = 0.1 + Math.random() * 0.2;
  return Math.max(1, Math.floor(stealPercent));
}

// 随机事件（虫害、杂草）
export function rollRandomEvent(): 'pest' | 'weed' | 'none' {
  const rand = Math.random();
  if (rand < GAME_CONSTANTS.RANDOM_EVENT_CHANCE) {
    return Math.random() < 0.5 ? 'pest' : 'weed';
  }
  return 'none';
}

// 检查升级
export function checkLevelUp(currentLevel: number, currentExp: number): { leveled: boolean; newLevel: number; reward: string } {
  let newLevel = currentLevel;
  let reward = '';

  // 查找下一个等级
  for (let i = 0; i < LEVELS.length; i++) {
    if (LEVELS[i].totalExp <= currentExp && LEVELS[i].level > currentLevel) {
      newLevel = LEVELS[i].level;
      reward = LEVELS[i].reward;
    }
  }

  return {
    leveled: newLevel > currentLevel,
    newLevel,
    reward
  };
}

// 获取玩家解锁的地块数
export function getUnlockedPlots(level: number): number {
  const levelConfig = LEVELS.find(l => l.level === level);
  return levelConfig ? levelConfig.plotsUnlocked : 6;
}

// 获取升级所需经验
export function getExpForNextLevel(currentLevel: number): number {
  const nextLevel = LEVELS.find(l => l.level === currentLevel + 1);
  return nextLevel ? nextLevel.totalExp : -1; // -1表示已满级
}
