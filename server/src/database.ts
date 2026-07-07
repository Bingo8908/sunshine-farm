// 阳光牧场 - 数据库初始化和操作
import Database, { Database as DatabaseType } from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { GAME_CONSTANTS } from './config';

// 数据库文件路径
const dbPath = path.join(__dirname, '..', 'data', 'sunshine-farm.db');

// 确保 data 目录存在
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 创建数据库连接
const db: DatabaseType = new Database(dbPath);

// 开启WAL模式提升性能
db.pragma('journal_mode = WAL');

// 初始化数据库表
function initializeDatabase(): void {
  db.exec(`
    -- 玩家表
    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL DEFAULT '牧场主',
      level INTEGER NOT NULL DEFAULT 1,
      exp INTEGER NOT NULL DEFAULT 0,
      coins INTEGER NOT NULL DEFAULT 100,
      total_earned INTEGER NOT NULL DEFAULT 0,
      total_harvested INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    -- 地块表
    CREATE TABLE IF NOT EXISTS plots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER NOT NULL,
      plot_index INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'empty',
      crop_id TEXT,
      planted_at INTEGER,
      current_stage INTEGER NOT NULL DEFAULT 0,
      harvest_remaining INTEGER NOT NULL DEFAULT 0,
      watered INTEGER NOT NULL DEFAULT 0,
      has_pest INTEGER NOT NULL DEFAULT 0,
      has_weed INTEGER NOT NULL DEFAULT 0,
      guard_dog_active INTEGER NOT NULL DEFAULT 0,
      UNIQUE(player_id, plot_index),
      FOREIGN KEY (player_id) REFERENCES players(id)
    );

    -- 背包表
    CREATE TABLE IF NOT EXISTS inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER NOT NULL,
      item_type TEXT NOT NULL,
      item_id TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      UNIQUE(player_id, item_type, item_id),
      FOREIGN KEY (player_id) REFERENCES players(id)
    );

    -- 偷菜记录表
    CREATE TABLE IF NOT EXISTS steal_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      thief_id TEXT NOT NULL,
      victim_id TEXT NOT NULL,
      plot_id INTEGER NOT NULL,
      crop_id TEXT NOT NULL,
      amount INTEGER NOT NULL,
      stolen_at INTEGER NOT NULL
    );

    -- 帮助记录表
    CREATE TABLE IF NOT EXISTS help_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      helper_id TEXT NOT NULL,
      helped_id TEXT NOT NULL,
      help_type TEXT NOT NULL,
      helped_at INTEGER NOT NULL
    );

    -- 每日任务进度表
    CREATE TABLE IF NOT EXISTS daily_quest_progress (
      player_id INTEGER NOT NULL,
      quest_id TEXT NOT NULL,
      progress INTEGER NOT NULL DEFAULT 0,
      completed INTEGER NOT NULL DEFAULT 0,
      date TEXT NOT NULL,
      PRIMARY KEY (player_id, quest_id, date),
      FOREIGN KEY (player_id) REFERENCES players(id)
    );

    -- 成就表
    CREATE TABLE IF NOT EXISTS achievements (
      player_id INTEGER NOT NULL,
      achievement_id TEXT NOT NULL,
      unlocked_at INTEGER NOT NULL,
      PRIMARY KEY (player_id, achievement_id),
      FOREIGN KEY (player_id) REFERENCES players(id)
    );

    -- 通知表
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      read INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (player_id) REFERENCES players(id)
    );
  `);

  console.log('[数据库] 表结构初始化完成');
}

// 初始化默认玩家
function initializeDefaultPlayer(): void {
  const player = db.prepare('SELECT id FROM players WHERE id = ?').get(GAME_CONSTANTS.DEFAULT_PLAYER_ID);

  if (!player) {
    const now = Math.floor(Date.now() / 1000);

    // 创建默认玩家
    db.prepare(`
      INSERT INTO players (id, username, level, exp, coins, total_earned, total_harvested, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(GAME_CONSTANTS.DEFAULT_PLAYER_ID, '牧场主', 1, 0, 100, 0, 0, now);

    // 创建初始6块地
    for (let i = 0; i < 6; i++) {
      db.prepare(`
        INSERT INTO plots (player_id, plot_index, status) VALUES (?, ?, 'empty')
      `).run(GAME_CONSTANTS.DEFAULT_PLAYER_ID, i);
    }

    // 给默认玩家一些初始物品
    const initialItems = [
      { type: 'seed', id: 'radish', qty: 5 },
      { type: 'item', id: 'water_can', qty: 3 },
      { type: 'item', id: 'fertilizer', qty: 2 },
    ];

    for (const item of initialItems) {
      db.prepare(`
        INSERT OR REPLACE INTO inventory (player_id, item_type, item_id, quantity)
        VALUES (?, ?, ?, ?)
      `).run(GAME_CONSTANTS.DEFAULT_PLAYER_ID, item.type, item.id, item.qty);
    }

    console.log('[数据库] 默认玩家初始化完成');
  }
}

// 初始化
initializeDatabase();
initializeDefaultPlayer();

export default db;
