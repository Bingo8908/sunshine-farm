// 阳光牧场 - 社交功能路由（AI好友）
import { Router, Request, Response } from 'express';
import db from '../database';
import { AI_FRIENDS, CROPS, GAME_CONSTANTS } from '../config';
import { generateFriendFarm } from '../services/aiFriendService';
import { calculateGrowthStage, calculateStealAmount, canHarvest } from '../services/gameLogic';

const router = Router();

// 获取好友列表
router.get('/', (req: Request, res: Response) => {
  try {
    const friends = AI_FRIENDS.map(friend => {
      const farm = generateFriendFarm(friend.id);
      const ripePlots = farm.filter(p => p.status === 'ripe').length;
      return {
        ...friend,
        farm_preview: {
          total_plots: farm.length,
          ripe_plots: ripePlots
        }
      };
    });

    res.json({ success: true, data: { friends } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取好友农场
router.get('/:friendId/farm', (req: Request, res: Response) => {
  try {
    const friendId = req.params.friendId as string;
    const friend = AI_FRIENDS.find(f => f.id === friendId);

    if (!friend) {
      return res.status(404).json({ success: false, error: '好友不存在' });
    }

    const plots = generateFriendFarm(friendId);
    const now = Math.floor(Date.now() / 1000);

    // 为每个地块计算生长进度
    const plotsWithProgress = plots.map(plot => {
      let growthInfo = { stage: 0, progress: 0, timeLeft: 0 };
      if (plot.crop_id && plot.planted_at) {
        growthInfo = calculateGrowthStage(plot.crop_id, plot.planted_at);
      }
      return {
        ...plot,
        current_stage: growthInfo.stage,
        growth_progress: growthInfo.progress,
        time_left: growthInfo.timeLeft,
        crop_info: plot.crop_id ? CROPS[plot.crop_id] : null,
      };
    });

    // 更新新手任务进度（首次访问好友农场）
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    db.prepare(`
      INSERT INTO daily_quest_progress (player_id, quest_id, progress, completed, date)
      VALUES (?, 'newbie_friend', 1, 0, 'permanent')
      ON CONFLICT(player_id, quest_id, date) DO UPDATE SET progress = MAX(progress, 1)
    `).run(playerId);

    res.json({
      success: true,
      data: { friend, plots: plotsWithProgress }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 偷菜
router.post('/:friendId/steal/:plotIndex', (req: Request, res: Response) => {
  try {
    const friendId = req.params.friendId as string;
    const plotIndex = req.params.plotIndex as string;
    const plotIndexNum = parseInt(plotIndex);
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const friend = AI_FRIENDS.find(f => f.id === friendId);

    if (!friend) {
      return res.status(404).json({ success: false, error: '好友不存在' });
    }

    // 检查冷却时间
    const lastSteal = db.prepare(`
      SELECT MAX(stolen_at) as last_time FROM steal_log WHERE thief_id = ? AND victim_id = ?
    `).get('1', friendId) as any;

    const now = Math.floor(Date.now() / 1000);
    if (lastSteal?.last_time && (now - lastSteal.last_time) < GAME_CONSTANTS.STEAL_COOLDOWN) {
      const remaining = GAME_CONSTANTS.STEAL_COOLDOWN - (now - lastSteal.last_time);
      return res.status(400).json({ success: false, error: `偷菜冷却中，还需${Math.ceil(remaining / 60)}分钟` });
    }

    // 检查狗粮
    if (friend.dogActive) {
      return res.status(400).json({ success: false, error: `${friend.name}的看门狗正在巡逻，无法偷菜！` });
    }

    // 获取好友农场
    const plots = generateFriendFarm(friendId);
    const plot = plots.find(p => p.plot_index === plotIndexNum);

    if (!plot) {
      return res.status(404).json({ success: false, error: '地块不存在' });
    }

    if (!canHarvest(plot)) {
      return res.status(400).json({ success: false, error: '该地块无法偷取' });
    }

    const crop = CROPS[plot.crop_id];
    const stealAmount = calculateStealAmount(plot);

    // 将偷取的作物加入背包
    db.prepare(`
      INSERT INTO inventory (player_id, item_type, item_id, quantity) VALUES (?, 'crop', ?, ?)
      ON CONFLICT(player_id, item_type, item_id) DO UPDATE SET quantity = quantity + ?
    `).run(playerId, crop.id, stealAmount, stealAmount);

    // 记录偷菜
    db.prepare('INSERT INTO steal_log (thief_id, victim_id, plot_id, crop_id, amount, stolen_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run('1', friendId, plotIndexNum, crop.id, stealAmount, now);

    // 增加经验
    db.prepare('UPDATE players SET exp = exp + ? WHERE id = ?').run(Math.floor(crop.expReward * 0.3), playerId);

    // 更新每日任务进度
    const today = new Date().toISOString().split('T')[0];
    db.prepare(`
      INSERT INTO daily_quest_progress (player_id, quest_id, progress, completed, date)
      VALUES (?, 'daily_steal_2', 1, 0, ?)
      ON CONFLICT(player_id, quest_id, date) DO UPDATE SET progress = progress + 1
    `).run(playerId, today);

    // 添加通知
    db.prepare('INSERT INTO notifications (player_id, message, type, read, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(playerId, `从${friend.name}的农场偷到了${stealAmount}个${crop.name}！`, 'steal', 0, now);

    res.json({
      success: true,
      data: {
        message: `成功偷取了${stealAmount}个${crop.name}！`,
        crop,
        amount: stealAmount,
        exp_gained: Math.floor(crop.expReward * 0.3)
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 帮助好友（除草/除虫/浇水）
router.post('/:friendId/help', (req: Request, res: Response) => {
  try {
    const friendId = req.params.friendId as string;
    const { helpType, plotIndex } = req.body;
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const friend = AI_FRIENDS.find(f => f.id === friendId);

    if (!friend) {
      return res.status(404).json({ success: false, error: '好友不存在' });
    }

    if (!['weed', 'bug', 'water'].includes(helpType)) {
      return res.status(400).json({ success: false, error: '无效的帮助类型' });
    }

    // 检查冷却时间
    const lastHelp = db.prepare(`
      SELECT MAX(helped_at) as last_time FROM help_log WHERE helper_id = ? AND helped_id = ?
    `).get('1', friendId) as any;

    const now = Math.floor(Date.now() / 1000);
    if (lastHelp?.last_time && (now - lastHelp.last_time) < GAME_CONSTANTS.HELP_COOLDOWN) {
      const remaining = GAME_CONSTANTS.HELP_COOLDOWN - (now - lastHelp.last_time);
      return res.status(400).json({ success: false, error: `帮助冷却中，还需${Math.ceil(remaining / 60)}分钟` });
    }

    // 记录帮助
    db.prepare('INSERT INTO help_log (helper_id, helped_id, help_type, helped_at) VALUES (?, ?, ?, ?)')
      .run('1', friendId, helpType, now);

    // 给予奖励（金币和经验）
    const rewardCoins = 10;
    const rewardExp = 5;
    db.prepare('UPDATE players SET coins = coins + ?, exp = exp + ? WHERE id = ?')
      .run(rewardCoins, rewardExp, playerId);

    // 更新每日任务进度
    const today = new Date().toISOString().split('T')[0];
    db.prepare(`
      INSERT INTO daily_quest_progress (player_id, quest_id, progress, completed, date)
      VALUES (?, 'daily_help_2', 1, 0, ?)
      ON CONFLICT(player_id, quest_id, date) DO UPDATE SET progress = progress + 1
    `).run(playerId, today);

    const helpTypeNames: Record<string, string> = { weed: '除草', bug: '除虫', water: '浇水' };

    // 添加通知
    db.prepare('INSERT INTO notifications (player_id, message, type, read, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(playerId, `帮助${friend.name}${helpTypeNames[helpType]}，获得${rewardCoins}金币和${rewardExp}经验`, 'help', 0, now);

    res.json({
      success: true,
      data: {
        message: `帮助${friend.name}${helpTypeNames[helpType]}成功！获得${rewardCoins}金币和${rewardExp}经验`,
        reward: { coins: rewardCoins, exp: rewardExp }
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 偷菜记录
router.get('/:friendId/steal-log', (req: Request, res: Response) => {
  try {
    const friendId = req.params.friendId as string;
    const logs = db.prepare(`
      SELECT * FROM steal_log WHERE victim_id = ? ORDER BY stolen_at DESC LIMIT 20
    `).all(friendId) as any[];

    // 附加作物信息
    const detailedLogs = logs.map((log: any) => ({
      ...log,
      crop_info: CROPS[log.crop_id] || null
    }));

    res.json({ success: true, data: { logs: detailedLogs } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
