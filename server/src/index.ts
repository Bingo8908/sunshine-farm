// 阳光牧场 - 主入口文件
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import farmRoutes from './routes/farm';
import shopRoutes from './routes/shop';
import playerRoutes from './routes/player';
import socialRoutes from './routes/social';
import gameRoutes, { updateWeather } from './routes/game';
import db from './database';
import { GAME_CONSTANTS } from './config';

const app = express();
const PORT = 3001;

// CORS中间件（允许前端访问）
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// JSON解析中间件
app.use(express.json());

// 注册路由
app.use('/api/farm', farmRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/player', playerRoutes);
app.use('/api/friends', socialRoutes);
app.use('/api/game', gameRoutes);

// 通知路由（放在 game 路由中，但需要单独注册到 /api/notifications）
app.get('/api/notifications', (req: Request, res: Response) => {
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

// 健康检查
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ success: true, data: { status: 'ok', timestamp: Math.floor(Date.now() / 1000) } });
});

// 错误处理中间件
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('[错误]', err.stack);
  res.status(500).json({
    success: false,
    error: '服务器内部错误'
  });
});

// 404处理
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: '接口不存在'
  });
});

// 定时任务：每5分钟随机给玩家地块添加虫害/杂草（10%概率每块地）
setInterval(() => {
  try {
    const playerId = GAME_CONSTANTS.DEFAULT_PLAYER_ID;
    const plots = db.prepare('SELECT * FROM plots WHERE player_id = ? AND crop_id IS NOT NULL').all(playerId) as any[];
    
    for (const plot of plots) {
      if (Math.random() < GAME_CONSTANTS.TIMER_EVENT_CHANCE) {
        const eventType = Math.random() < 0.5 ? 'pest' : 'weed';
        if (eventType === 'pest' && !plot.has_pest) {
          db.prepare('UPDATE plots SET has_pest = 1 WHERE id = ?').run(plot.id);
          console.log(`[定时任务] 地块${plot.plot_index}出现虫害`);
        } else if (eventType === 'weed' && !plot.has_weed) {
          db.prepare('UPDATE plots SET has_weed = 1 WHERE id = ?').run(plot.id);
          console.log(`[定时任务] 地块${plot.plot_index}出现杂草`);
        }
      }
    }
  } catch (err) {
    console.error('[定时任务] 随机事件生成失败:', err);
  }
}, GAME_CONSTANTS.TIMER_INTERVAL);

// 定时任务：每30分钟更新天气
setInterval(() => {
  try {
    updateWeather();
  } catch (err) {
    console.error('[定时任务] 天气更新失败:', err);
  }
}, GAME_CONSTANTS.WEATHER_INTERVAL * 1000);

// 启动服务器
app.listen(PORT, () => {
  console.log(`\n🌞 阳光牧场服务器已启动`);
  console.log(`📍 地址: http://localhost:${PORT}`);
  console.log(`🕐 启动时间: ${new Date().toLocaleString()}`);
  console.log(`\n📋 可用接口:`);
  console.log(`  - GET  /api/health`);
  console.log(`  - GET  /api/farm`);
  console.log(`  - GET  /api/shop/seeds`);
  console.log(`  - GET  /api/shop/items`);
  console.log(`  - GET  /api/player`);
  console.log(`  - GET  /api/friends`);
  console.log(`  - GET  /api/game/weather`);
  console.log(`  - GET  /api/notifications\n`);
});

export default app;
