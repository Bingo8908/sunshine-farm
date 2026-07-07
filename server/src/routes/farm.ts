// 阳光牧场 - 农场操作路由
import { Router, Request, Response } from 'express';
import db from '../database';
import { CROPS, ITEMS, GAME_CONSTANTS } from '../config';
import { calculateGrowthStage, canHarvest, getUnlockedPlots, rollRandomEvent } from '../services/gameLogic';

const router = Router();

// 获取玩家农场状态
router.get('/', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;
    if (!player) {
      return res.status(404).json({ success: false, error: '玩家不存在' });
    }

    const plots = db.prepare('SELECT * FROM plots WHERE player_id = ? ORDER BY plot_index').all(playerId) as any[];
    const unlockedPlots = getUnlockedPlots(player.level);
    const now = Math.floor(Date.now() / 1000);

    // 为每个地块计算实时生长进度
    const plotsWithProgress = plots.map((plot: any) => {
      let growthInfo = { stage: 0, progress: 0, timeLeft: 0 };
      
      if (plot.crop_id && plot.planted_at) {
        growthInfo = calculateGrowthStage(plot.crop_id, plot.planted_at);
      }

      // 检查是否枯萎（超过成熟时间30分钟未收获）
      let status = plot.status;
      if (plot.crop_id && plot.planted_at) {
        const crop = CROPS[plot.crop_id];
        if (crop) {
          const totalGrowthTime = crop.growthStages * crop.growthTime;
          const elapsed = now - plot.planted_at;
          if (elapsed > totalGrowthTime + 1800 && plot.harvest_remaining > 0) {
            status = 'withered';
          }
        }
      }

      return {
        ...plot,
        status,
        current_stage: growthInfo.stage,
        growth_progress: growthInfo.progress,
        time_left: growthInfo.timeLeft,
        crop_info: plot.crop_id ? CROPS[plot.crop_id] : null,
      };
    });

    // 随机事件检查（5%概率）
    const event = rollRandomEvent();
    if (event !== 'none') {
      // 随机选一块有作物的地
      const plantedPlots = plots.filter((p: any) => p.crop_id && p.status !== 'empty');
      if (plantedPlots.length > 0) {
        const targetPlot = plantedPlots[Math.floor(Math.random() * plantedPlots.length)];
        if (event === 'pest' && !targetPlot.has_pest) {
          db.prepare('UPDATE plots SET has_pest = 1 WHERE id = ?').run(targetPlot.id);
        } else if (event === 'weed' && !targetPlot.has_weed) {
          db.prepare('UPDATE plots SET has_weed = 1 WHERE id = ?').run(targetPlot.id);
        }
      }
    }

    res.json({
      success: true,
      data: {
        player,
        plots: plotsWithProgress,
        unlocked_plots: unlockedPlots,
        random_event: event
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 翻地
router.post('/plow/:plotIndex', (req: Request, res: Response) => {
  try {
    const plotIndex = parseInt(req.params.plotIndex as string);
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;
    const unlockedPlots = getUnlockedPlots(player.level);

    if (plotIndex >= unlockedPlots) {
      return res.status(400).json({ success: false, error: '该地块尚未解锁' });
    }

    const plot = db.prepare('SELECT * FROM plots WHERE player_id = ? AND plot_index = ?').get(playerId, plotIndex) as any;
    
    if (!plot) {
      // 创建新地块
      db.prepare('INSERT INTO plots (player_id, plot_index, status) VALUES (?, ?, ?)').run(playerId, plotIndex, 'plowed');
    } else if (plot.status !== 'empty' && plot.status !== 'withered') {
      return res.status(400).json({ success: false, error: '该地块无法翻地' });
    } else {
      db.prepare('UPDATE plots SET status = ?, crop_id = NULL, planted_at = NULL, current_stage = 0, harvest_remaining = 0, has_pest = 0, has_weed = 0 WHERE id = ?')
        .run('plowed', plot.id);
    }

    res.json({ success: true, data: { message: '翻地完成' } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 播种
router.post('/plant/:plotIndex', (req: Request, res: Response) => {
  try {
    const plotIndex = parseInt(req.params.plotIndex as string);
    const { cropId } = req.body;
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;

    if (!cropId || !CROPS[cropId]) {
      return res.status(400).json({ success: false, error: '无效的作物' });
    }

    const crop = CROPS[cropId];
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    // 检查等级
    if (player.level < crop.levelRequired) {
      return res.status(400).json({ success: false, error: `需要${crop.levelRequired}级才能种植` });
    }

    // 检查背包种子
    const seedItem = db.prepare('SELECT * FROM inventory WHERE player_id = ? AND item_type = ? AND item_id = ?')
      .get(playerId, 'seed', cropId) as any;

    if (!seedItem || seedItem.quantity <= 0) {
      return res.status(400).json({ success: false, error: '背包中没有该种子' });
    }

    const plot = db.prepare('SELECT * FROM plots WHERE player_id = ? AND plot_index = ?').get(playerId, plotIndex) as any;
    
    if (!plot || (plot.status !== 'plowed' && plot.status !== 'empty')) {
      return res.status(400).json({ success: false, error: '该地块无法播种' });
    }

    const now = Math.floor(Date.now() / 1000);

    // 扣除种子
    db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(seedItem.id);
    if (seedItem.quantity - 1 <= 0) {
      db.prepare('DELETE FROM inventory WHERE id = ?').run(seedItem.id);
    }

    // 更新地块状态
    db.prepare(`
      UPDATE plots SET status = 'seeded', crop_id = ?, planted_at = ?, current_stage = 0, 
      harvest_remaining = ?, has_pest = 0, has_weed = 0 WHERE id = ?
    `).run(cropId, now, crop.harvestCount, plot.id);

    res.json({ success: true, data: { message: `已播种${crop.name}`, crop } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 浇水
router.post('/water/:plotIndex', (req: Request, res: Response) => {
  try {
    const plotIndex = parseInt(req.params.plotIndex as string);
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;

    // 检查浇水壶
    const waterItem = db.prepare('SELECT * FROM inventory WHERE player_id = ? AND item_type = ? AND item_id = ?')
      .get(playerId, 'item', 'water_can') as any;

    if (!waterItem || waterItem.quantity <= 0) {
      return res.status(400).json({ success: false, error: '没有浇水壶' });
    }

    const plot = db.prepare('SELECT * FROM plots WHERE player_id = ? AND plot_index = ?').get(playerId, plotIndex) as any;
    
    if (!plot || !plot.crop_id) {
      return res.status(400).json({ success: false, error: '该地块没有作物' });
    }

    if (plot.watered) {
      return res.status(400).json({ success: false, error: '该地块已经浇过水了' });
    }

    // 扣除浇水壶
    db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(waterItem.id);
    if (waterItem.quantity - 1 <= 0) {
      db.prepare('DELETE FROM inventory WHERE id = ?').run(waterItem.id);
    }

    // 标记已浇水
    db.prepare('UPDATE plots SET watered = 1 WHERE id = ?').run(plot.id);

    res.json({ success: true, data: { message: '浇水成功，生长速度提升10%' } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 施肥
router.post('/fertilize/:plotIndex', (req: Request, res: Response) => {
  try {
    const plotIndex = parseInt(req.params.plotIndex as string);
    const { itemId } = req.body;
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;

    const fertilizeId = itemId || 'fertilizer';
    if (!ITEMS[fertilizeId] || ITEMS[fertilizeId].type !== 'fertilizer') {
      return res.status(400).json({ success: false, error: '无效的化肥' });
    }

    const item = ITEMS[fertilizeId];

    // 检查背包
    const invItem = db.prepare('SELECT * FROM inventory WHERE player_id = ? AND item_type = ? AND item_id = ?')
      .get(playerId, 'item', fertilizeId) as any;

    if (!invItem || invItem.quantity <= 0) {
      return res.status(400).json({ success: false, error: '没有该化肥' });
    }

    const plot = db.prepare('SELECT * FROM plots WHERE player_id = ? AND plot_index = ?').get(playerId, plotIndex) as any;
    
    if (!plot || !plot.crop_id || !plot.planted_at) {
      return res.status(400).json({ success: false, error: '该地块没有正在生长的作物' });
    }

    // 扣除化肥
    db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(invItem.id);
    if (invItem.quantity - 1 <= 0) {
      db.prepare('DELETE FROM inventory WHERE id = ?').run(invItem.id);
    }

    // 加速生长：将planted_at往前推移
    const speedUpSeconds = Math.floor(item.effectValue / 100 * CROPS[plot.crop_id].growthTime);
    const newPlantedAt = plot.planted_at - speedUpSeconds;
    db.prepare('UPDATE plots SET planted_at = ? WHERE id = ?').run(newPlantedAt, plot.id);

    res.json({ success: true, data: { message: `使用了${item.name}，加速${speedUpSeconds}秒` } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 收获
router.post('/harvest/:plotIndex', (req: Request, res: Response) => {
  try {
    const plotIndex = parseInt(req.params.plotIndex as string);
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;

    const plot = db.prepare('SELECT * FROM plots WHERE player_id = ? AND plot_index = ?').get(playerId, plotIndex) as any;
    
    if (!plot || !canHarvest(plot)) {
      return res.status(400).json({ success: false, error: '该地块无法收获' });
    }

    const crop = CROPS[plot.crop_id];
    if (!crop) {
      return res.status(400).json({ success: false, error: '作物信息无效' });
    }

    // 将作物加入背包
    db.prepare(`
      INSERT INTO inventory (player_id, item_type, item_id, quantity) VALUES (?, 'crop', ?, 1)
      ON CONFLICT(player_id, item_type, item_id) DO UPDATE SET quantity = quantity + 1
    `).run(playerId, crop.id);

    // 增加经验
    db.prepare('UPDATE players SET exp = exp + ?, total_harvested = total_harvested + 1 WHERE id = ?')
      .run(crop.expReward, playerId);

    const newHarvestRemaining = plot.harvest_remaining - 1;

    if (newHarvestRemaining > 0) {
      // 多季作物：重新进入生长阶段
      const now = Math.floor(Date.now() / 1000);
      db.prepare(`
        UPDATE plots SET status = 'growing', planted_at = ?, current_stage = 0, 
        harvest_remaining = ?, watered = 0 WHERE id = ?
      `).run(now, newHarvestRemaining, plot.id);
    } else {
      // 单季或最后一次收获：清空地块
      db.prepare(`
        UPDATE plots SET status = 'empty', crop_id = NULL, planted_at = NULL, current_stage = 0, 
        harvest_remaining = 0, watered = 0, has_pest = 0, has_weed = 0 WHERE id = ?
      `).run(plot.id);
    }

    // 检查升级
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    res.json({
      success: true,
      data: {
        message: `收获了${crop.name}！获得${crop.expReward}经验`,
        crop,
        exp_gained: crop.expReward,
        player_level: player.level,
        player_exp: player.exp
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 除虫
router.post('/remove-pest/:plotIndex', (req: Request, res: Response) => {
  try {
    const plotIndex = parseInt(req.params.plotIndex as string);
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;

    // 检查农药
    const pesticide = db.prepare('SELECT * FROM inventory WHERE player_id = ? AND item_type = ? AND item_id = ?')
      .get(playerId, 'item', 'pesticide') as any;

    if (!pesticide || pesticide.quantity <= 0) {
      return res.status(400).json({ success: false, error: '没有农药' });
    }

    const plot = db.prepare('SELECT * FROM plots WHERE player_id = ? AND plot_index = ?').get(playerId, plotIndex) as any;
    
    if (!plot || !plot.has_pest) {
      return res.status(400).json({ success: false, error: '该地块没有虫害' });
    }

    // 扣除农药
    db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(pesticide.id);
    if (pesticide.quantity - 1 <= 0) {
      db.prepare('DELETE FROM inventory WHERE id = ?').run(pesticide.id);
    }

    // 清除虫害
    db.prepare('UPDATE plots SET has_pest = 0 WHERE id = ?').run(plot.id);

    res.json({ success: true, data: { message: '除虫成功！' } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 除草
router.post('/remove-weed/:plotIndex', (req: Request, res: Response) => {
  try {
    const plotIndex = parseInt(req.params.plotIndex as string);
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;

    const plot = db.prepare('SELECT * FROM plots WHERE player_id = ? AND plot_index = ?').get(playerId, plotIndex) as any;
    
    if (!plot || !plot.has_weed) {
      return res.status(400).json({ success: false, error: '该地块没有杂草' });
    }

    // 除草不需要消耗道具
    db.prepare('UPDATE plots SET has_weed = 0 WHERE id = ?').run(plot.id);

    res.json({ success: true, data: { message: '除草成功！' } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
