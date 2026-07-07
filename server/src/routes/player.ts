// 阳光牧场 - 玩家信息路由
import { Router, Request, Response } from 'express';
import db from '../database';
import { CROPS, ACHIEVEMENTS, QUESTS, LEVELS, GAME_CONSTANTS } from '../config';
import { checkLevelUp, getUnlockedPlots, getExpForNextLevel } from '../services/gameLogic';

const router = Router();

// 获取玩家完整信息
router.get('/', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    if (!player) {
      return res.status(404).json({ success: false, error: '玩家不存在' });
    }

    const inventory = db.prepare('SELECT * FROM inventory WHERE player_id = ? AND quantity > 0').all(playerId) as any[];
    const unlockedPlots = getUnlockedPlots(player.level);
    const nextLevelExp = getExpForNextLevel(player.level);
    const currentLevelConfig = LEVELS.find(l => l.level === player.level);

    res.json({
      success: true,
      data: {
        player: {
          ...player,
          unlocked_plots: unlockedPlots,
          next_level_exp: nextLevelExp,
          current_level_config: currentLevelConfig
        },
        inventory
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取背包详情
router.get('/inventory', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const inventory = db.prepare('SELECT * FROM inventory WHERE player_id = ? AND quantity > 0').all(playerId) as any[];

    // 为背包物品附加详细信息
    const detailedInventory = inventory.map((item: any) => {
      let detail: any = null;
      if (item.item_type === 'seed') {
        detail = CROPS[item.item_id];
      } else if (item.item_type === 'item') {
        const { ITEMS } = require('../config');
        detail = ITEMS[item.item_id];
      } else if (item.item_type === 'crop') {
        detail = CROPS[item.item_id];
      }
      return { ...item, detail };
    });

    res.json({ success: true, data: { inventory: detailedInventory } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 一键出售所有农产品
router.post('/sell-all', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const crops = db.prepare("SELECT * FROM inventory WHERE player_id = ? AND item_type = 'crop' AND quantity > 0").all(playerId) as any[];

    if (crops.length === 0) {
      return res.status(400).json({ success: false, error: '背包中没有可出售的农产品' });
    }

    let totalEarned = 0;
    const soldItems: any[] = [];

    for (const cropItem of crops) {
      const crop = CROPS[cropItem.item_id];
      if (crop) {
        const earned = crop.sellPrice * cropItem.quantity;
        totalEarned += earned;
        soldItems.push({
          crop_id: cropItem.item_id,
          name: crop.name,
          quantity: cropItem.quantity,
          earned
        });
      }
    }

    // 清空农产品
    db.prepare("DELETE FROM inventory WHERE player_id = ? AND item_type = 'crop'").run(playerId);

    // 增加金币
    db.prepare('UPDATE players SET coins = coins + ?, total_earned = total_earned + ? WHERE id = ?')
      .run(totalEarned, totalEarned, playerId);

    const updatedPlayer = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    res.json({
      success: true,
      data: {
        message: `一键出售完成！共获得${totalEarned}金币`,
        sold_items: soldItems,
        total_earned: totalEarned,
        coins_remaining: updatedPlayer.coins
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取成就列表和解锁状态
router.get('/achievements', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;
    const unlocked = db.prepare('SELECT * FROM achievements WHERE player_id = ?').all(playerId) as any[];
    const unlockedIds = new Set(unlocked.map((a: any) => a.achievement_id));

    // 计算各项进度
    const helpCount = (db.prepare("SELECT COUNT(*) as count FROM help_log WHERE helper_id = ?").get('1') as any).count;
    const stealCount = (db.prepare("SELECT COUNT(*) as count FROM steal_log WHERE thief_id = ?").get('1') as any).count;

    const achievementsWithStatus = ACHIEVEMENTS.map(achievement => {
      let progress = 0;
      switch (achievement.condition.type) {
        case 'harvest_count': progress = player.total_harvested; break;
        case 'total_earned': progress = player.total_earned; break;
        case 'help_count': progress = helpCount; break;
        case 'steal_count': progress = stealCount; break;
        case 'level': progress = player.level; break;
      }

      const isUnlocked = unlockedIds.has(achievement.id);
      const canUnlock = !isUnlocked && progress >= achievement.condition.target;

      return {
        ...achievement,
        progress,
        unlocked: isUnlocked,
        can_unlock: canUnlock,
        unlocked_at: unlocked.find((a: any) => a.achievement_id === achievement.id)?.unlocked_at || null
      };
    });

    // 自动解锁新成就
    for (const ach of achievementsWithStatus) {
      if (ach.can_unlock) {
        const now = Math.floor(Date.now() / 1000);
        db.prepare('INSERT OR IGNORE INTO achievements (player_id, achievement_id, unlocked_at) VALUES (?, ?, ?)')
          .run(playerId, ach.id, now);
        
        // 发放奖励
        db.prepare('UPDATE players SET coins = coins + ?, exp = exp + ? WHERE id = ?')
          .run(ach.reward.coins, ach.reward.exp, playerId);

        // 添加通知
        db.prepare('INSERT INTO notifications (player_id, message, type, read, created_at) VALUES (?, ?, ?, ?, ?)')
          .run(playerId, `🎉 解锁成就「${ach.name}」！获得${ach.reward.coins}金币和${ach.reward.exp}经验`, 'achievement', 0, now);

        ach.unlocked = true;
        ach.can_unlock = false;
      }
    }

    res.json({ success: true, data: { achievements: achievementsWithStatus } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取任务列表和进度
router.get('/quests', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const today = new Date().toISOString().split('T')[0];

    const questsData = QUESTS.map(quest => {
      let progress = 0;
      let completed = 0;

      if (quest.type === 'daily') {
        const record = db.prepare('SELECT * FROM daily_quest_progress WHERE player_id = ? AND quest_id = ? AND date = ?')
          .get(playerId, quest.id, today) as any;
        if (record) {
          progress = record.progress;
          completed = record.completed;
        }
      } else {
        // 新手任务：检查永久进度
        const record = db.prepare('SELECT * FROM daily_quest_progress WHERE player_id = ? AND quest_id = ? AND date = ?')
          .get(playerId, quest.id, 'permanent') as any;
        if (record) {
          progress = record.progress;
          completed = record.completed;
        }
      }

      return {
        ...quest,
        progress: Math.min(progress, quest.condition.target),
        completed: completed === 1,
        claimable: progress >= quest.condition.target && completed === 0
      };
    });

    res.json({ success: true, data: { quests: questsData, date: today } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
