// 阳光牧场 - 商店系统路由
import { Router, Request, Response } from 'express';
import db from '../database';
import { CROPS, ITEMS, GAME_CONSTANTS } from '../config';

const router = Router();

// 获取可购买的种子列表
router.get('/seeds', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    const seeds = Object.values(CROPS).map(crop => ({
      ...crop,
      unlocked: player.level >= crop.levelRequired,
      in_inventory: (() => {
        const inv = db.prepare('SELECT quantity FROM inventory WHERE player_id = ? AND item_type = ? AND item_id = ?')
          .get(playerId, 'seed', crop.id) as any;
        return inv ? inv.quantity : 0;
      })()
    }));

    res.json({ success: true, data: { seeds, player_level: player.level } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取道具列表
router.get('/items', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    const items = Object.values(ITEMS).map(item => ({
      ...item,
      unlocked: player.level >= item.levelRequired,
      in_inventory: (() => {
        const inv = db.prepare('SELECT quantity FROM inventory WHERE player_id = ? AND item_type = ? AND item_id = ?')
          .get(playerId, 'item', item.id) as any;
        return inv ? inv.quantity : 0;
      })()
    }));

    res.json({ success: true, data: { items, player_level: player.level } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 购买物品
router.post('/buy', (req: Request, res: Response) => {
  try {
    const { itemType, itemId, quantity = 1 } = req.body;
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    if (!itemType || !itemId || quantity < 1) {
      return res.status(400).json({ success: false, error: '参数错误' });
    }

    let price: number;
    let name: string;
    let levelRequired: number;

    if (itemType === 'seed') {
      const crop = CROPS[itemId];
      if (!crop) return res.status(404).json({ success: false, error: '种子不存在' });
      price = crop.seedPrice;
      name = crop.name + '种子';
      levelRequired = crop.levelRequired;
    } else if (itemType === 'item') {
      const item = ITEMS[itemId];
      if (!item) return res.status(404).json({ success: false, error: '道具不存在' });
      price = item.price;
      name = item.name;
      levelRequired = item.levelRequired;
    } else {
      return res.status(400).json({ success: false, error: '无效的物品类型' });
    }

    // 检查等级
    if (player.level < levelRequired) {
      return res.status(400).json({ success: false, error: `需要${levelRequired}级才能购买` });
    }

    const totalCost = price * quantity;
    if (player.coins < totalCost) {
      return res.status(400).json({ success: false, error: '金币不足' });
    }

    // 扣除金币
    db.prepare('UPDATE players SET coins = coins - ? WHERE id = ?').run(totalCost, playerId);

    // 添加到背包
    db.prepare(`
      INSERT INTO inventory (player_id, item_type, item_id, quantity) VALUES (?, ?, ?, ?)
      ON CONFLICT(player_id, item_type, item_id) DO UPDATE SET quantity = quantity + ?
    `).run(playerId, itemType, itemId, quantity, quantity);

    const updatedPlayer = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    res.json({
      success: true,
      data: {
        message: `购买了${quantity}个${name}，花费${totalCost}金币`,
        total_cost: totalCost,
        coins_remaining: updatedPlayer.coins
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 出售农产品
router.post('/sell', (req: Request, res: Response) => {
  try {
    const { cropId, quantity = 1 } = req.body;
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;

    if (!cropId || quantity < 1) {
      return res.status(400).json({ success: false, error: '参数错误' });
    }

    const crop = CROPS[cropId];
    if (!crop) {
      return res.status(404).json({ success: false, error: '作物不存在' });
    }

    // 检查背包
    const invItem = db.prepare('SELECT * FROM inventory WHERE player_id = ? AND item_type = ? AND item_id = ?')
      .get(playerId, 'crop', cropId) as any;

    if (!invItem || invItem.quantity < quantity) {
      return res.status(400).json({ success: false, error: '背包中数量不足' });
    }

    const totalEarned = crop.sellPrice * quantity;

    // 扣除背包
    const newQty = invItem.quantity - quantity;
    if (newQty <= 0) {
      db.prepare('DELETE FROM inventory WHERE id = ?').run(invItem.id);
    } else {
      db.prepare('UPDATE inventory SET quantity = ? WHERE id = ?').run(newQty, invItem.id);
    }

    // 增加金币
    db.prepare('UPDATE players SET coins = coins + ?, total_earned = total_earned + ? WHERE id = ?')
      .run(totalEarned, totalEarned, playerId);

    // 更新每日出售任务进度
    const today = new Date().toISOString().split('T')[0];
    db.prepare(`
      INSERT INTO daily_quest_progress (player_id, quest_id, progress, completed, date)
      VALUES (?, 'daily_sell_3', ?, 0, ?)
      ON CONFLICT(player_id, quest_id, date) DO UPDATE SET progress = progress + ?
    `).run(playerId, quantity, today, quantity);

    const updatedPlayer = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    res.json({
      success: true,
      data: {
        message: `出售了${quantity}个${crop.name}，获得${totalEarned}金币`,
        total_earned: totalEarned,
        coins_remaining: updatedPlayer.coins
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
