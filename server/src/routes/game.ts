// 阳光牧场 - 游戏系统路由
import { Router, Request, Response } from 'express';
import db from '../database';
import { WEATHERS, WeatherType, AI_FRIENDS, GAME_CONSTANTS } from '../config';

const router = Router();

// 当前天气状态（内存缓存）
let currentWeather: WeatherType = 'sunny';
let weatherUpdatedAt = Math.floor(Date.now() / 1000);

// 获取当前天气
router.get('/weather', (req: Request, res: Response) => {
  try {
    const now = Math.floor(Date.now() / 1000);
    const timeSinceUpdate = now - weatherUpdatedAt;

    // 每30分钟随机变化天气
    if (timeSinceUpdate >= GAME_CONSTANTS.WEATHER_INTERVAL) {
      const weatherTypes: WeatherType[] = ['sunny', 'cloudy', 'rainy', 'snowy'];
      const weights = [0.4, 0.3, 0.2, 0.1]; // 概率权重
      const rand = Math.random();
      let cumulative = 0;
      for (let i = 0; i < weatherTypes.length; i++) {
        cumulative += weights[i];
        if (rand < cumulative) {
          currentWeather = weatherTypes[i];
          break;
        }
      }
      weatherUpdatedAt = now;
    }

    const weather = WEATHERS[currentWeather];
    const nextChangeIn = GAME_CONSTANTS.WEATHER_INTERVAL - (now - weatherUpdatedAt);

    res.json({
      success: true,
      data: {
        weather,
        next_change_in: Math.max(nextChangeIn, 0)
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 每日签到
router.post('/checkin', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const today = new Date().toISOString().split('T')[0];
    const now = Math.floor(Date.now() / 1000);

    // 检查今日是否已签到（通过通知记录）
    const alreadyCheckedIn = db.prepare(`
      SELECT id FROM notifications WHERE player_id = ? AND type = 'checkin' AND created_at >= ?
    `).get(playerId, Math.floor(new Date(today).getTime() / 1000)) as any;

    if (alreadyCheckedIn) {
      return res.status(400).json({ success: false, error: '今日已签到' });
    }

    const reward = GAME_CONSTANTS.CHECKIN_REWARD;
    
    // 发放奖励
    db.prepare('UPDATE players SET coins = coins + ?, exp = exp + ? WHERE id = ?')
      .run(reward, 10, playerId);

    // 记录签到通知
    db.prepare('INSERT INTO notifications (player_id, message, type, read, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(playerId, `📅 每日签到！获得${reward}金币和10经验`, 'checkin', 0, now);

    res.json({
      success: true,
      data: {
        message: `签到成功！获得${reward}金币和10经验`,
        reward: { coins: reward, exp: 10 }
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 排行榜
router.get('/leaderboard', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId) as any;

    // 构建排行榜（玩家+AI好友）
    const leaderboard: any[] = [
      {
        id: 'player_1',
        name: player.username,
        emoji: '🧑‍🌾',
        level: player.level,
        exp: player.exp,
        total_harvested: player.total_harvested,
        is_player: true
      }
    ];

    // 添加AI好友
    for (const friend of AI_FRIENDS) {
      // 为AI好友生成模拟数据
      const mockExp = friend.level * 200 + Math.floor(Math.random() * 500);
      const mockHarvested = Math.floor(Math.random() * 50) + friend.level * 3;
      
      leaderboard.push({
        id: friend.id,
        name: friend.name,
        emoji: friend.emoji,
        level: friend.level,
        exp: mockExp,
        total_harvested: mockHarvested,
        is_player: false
      });
    }

    // 按等级和经验排序
    leaderboard.sort((a, b) => {
      if (a.level !== b.level) return b.level - a.level;
      return b.exp - a.exp;
    });

    // 添加排名
    const rankedLeaderboard = leaderboard.map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));

    res.json({ success: true, data: { leaderboard: rankedLeaderboard } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取通知消息
router.get('/notifications', (req: Request, res: Response) => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const notifications = db.prepare(`
      SELECT * FROM notifications WHERE player_id = ? ORDER BY created_at DESC LIMIT 50
    `).all(playerId) as any[];

    // 标记为已读
    db.prepare('UPDATE notifications SET read = 1 WHERE player_id = ? AND read = 0').run(playerId);

    res.json({ success: true, data: { notifications } });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 导出天气更新函数
export function updateWeather(): void {
  const weatherTypes: WeatherType[] = ['sunny', 'cloudy', 'rainy', 'snowy'];
  const weights = [0.4, 0.3, 0.2, 0.1];
  const rand = Math.random();
  let cumulative = 0;
  for (let i = 0; i < weatherTypes.length; i++) {
    cumulative += weights[i];
    if (rand < cumulative) {
      currentWeather = weatherTypes[i];
      break;
    }
  }
  weatherUpdatedAt = Math.floor(Date.now() / 1000);
  console.log(`[天气] 天气更新为: ${WEATHERS[currentWeather].name}`);
}

export function getCurrentWeather(): WeatherType {
  return currentWeather;
}

export default router;
