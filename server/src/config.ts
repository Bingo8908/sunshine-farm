// 阳光牧场 - 服务端游戏配置（从 shared/gameConfig.ts 复制）

// ============ 作物配置 ============
export interface CropConfig {
  id: string;
  name: string;
  emoji: string;
  category: 'vegetable' | 'fruit' | 'flower' | 'economic';
  growthStages: number;
  growthTime: number;
  seedPrice: number;
  harvestCount: number;
  sellPrice: number;
  expReward: number;
  levelRequired: number;
  description: string;
}

export const CROPS: Record<string, CropConfig> = {
  radish: {
    id: 'radish', name: '白萝卜', emoji: '🥕', category: 'vegetable',
    growthStages: 4, growthTime: 10, seedPrice: 10, harvestCount: 1,
    sellPrice: 25, expReward: 5, levelRequired: 1,
    description: '最基础的作物，生长快速，适合新手'
  },
  cabbage: {
    id: 'cabbage', name: '白菜', emoji: '🥬', category: 'vegetable',
    growthStages: 4, growthTime: 15, seedPrice: 15, harvestCount: 1,
    sellPrice: 35, expReward: 8, levelRequired: 2,
    description: '常见蔬菜，收益稳定'
  },
  carrot: {
    id: 'carrot', name: '胡萝卜', emoji: '🥕', category: 'vegetable',
    growthStages: 4, growthTime: 20, seedPrice: 20, harvestCount: 1,
    sellPrice: 50, expReward: 12, levelRequired: 3,
    description: '营养丰富的根茎蔬菜'
  },
  corn: {
    id: 'corn', name: '玉米', emoji: '🌽', category: 'vegetable',
    growthStages: 5, growthTime: 30, seedPrice: 30, harvestCount: 2,
    sellPrice: 70, expReward: 18, levelRequired: 5,
    description: '可多次收获的经济作物'
  },
  tomato: {
    id: 'tomato', name: '番茄', emoji: '🍅', category: 'vegetable',
    growthStages: 5, growthTime: 25, seedPrice: 25, harvestCount: 3,
    sellPrice: 60, expReward: 15, levelRequired: 4,
    description: '多季收获的热门蔬菜'
  },
  potato: {
    id: 'potato', name: '土豆', emoji: '🥔', category: 'vegetable',
    growthStages: 4, growthTime: 35, seedPrice: 35, harvestCount: 1,
    sellPrice: 80, expReward: 20, levelRequired: 6,
    description: '产量高的块茎作物'
  },
  strawberry: {
    id: 'strawberry', name: '草莓', emoji: '🍓', category: 'fruit',
    growthStages: 5, growthTime: 40, seedPrice: 60, harvestCount: 4,
    sellPrice: 100, expReward: 25, levelRequired: 8,
    description: '高价值多季水果'
  },
  watermelon: {
    id: 'watermelon', name: '西瓜', emoji: '🍉', category: 'fruit',
    growthStages: 6, growthTime: 60, seedPrice: 80, harvestCount: 1,
    sellPrice: 200, expReward: 40, levelRequired: 10,
    description: '大型水果，收益丰厚'
  },
  sunflower: {
    id: 'sunflower', name: '向日葵', emoji: '🌻', category: 'flower',
    growthStages: 5, growthTime: 45, seedPrice: 50, harvestCount: 2,
    sellPrice: 90, expReward: 22, levelRequired: 7,
    description: '美丽的观赏花卉'
  },
  rose: {
    id: 'rose', name: '玫瑰', emoji: '🌹', category: 'flower',
    growthStages: 6, growthTime: 50, seedPrice: 70, harvestCount: 3,
    sellPrice: 120, expReward: 30, levelRequired: 9,
    description: '浪漫的红色玫瑰'
  },
  wheat: {
    id: 'wheat', name: '小麦', emoji: '🌾', category: 'economic',
    growthStages: 4, growthTime: 25, seedPrice: 20, harvestCount: 1,
    sellPrice: 45, expReward: 10, levelRequired: 3,
    description: '基础经济作物'
  },
  grape: {
    id: 'grape', name: '葡萄', emoji: '🍇', category: 'fruit',
    growthStages: 6, growthTime: 55, seedPrice: 90, harvestCount: 3,
    sellPrice: 150, expReward: 35, levelRequired: 12,
    description: '高价值的藤蔓水果'
  },
};

// ============ 道具配置 ============
export interface ItemConfig {
  id: string;
  name: string;
  emoji: string;
  type: 'fertilizer' | 'pesticide' | 'water' | 'dog_food' | 'decoration';
  price: number;
  effect: string;
  effectValue: number;
  levelRequired: number;
  description: string;
}

export const ITEMS: Record<string, ItemConfig> = {
  fertilizer: {
    id: 'fertilizer', name: '普通化肥', emoji: '💊', type: 'fertilizer',
    price: 30, effect: 'speed_up', effectValue: 50, levelRequired: 1,
    description: '加速作物生长50%'
  },
  super_fertilizer: {
    id: 'super_fertilizer', name: '高级化肥', emoji: '💎', type: 'fertilizer',
    price: 80, effect: 'speed_up', effectValue: 80, levelRequired: 5,
    description: '加速作物生长80%'
  },
  pesticide: {
    id: 'pesticide', name: '农药', emoji: '🧴', type: 'pesticide',
    price: 20, effect: 'remove_pest', effectValue: 100, levelRequired: 1,
    description: '清除作物上的害虫'
  },
  water_can: {
    id: 'water_can', name: '浇水壶', emoji: '🚿', type: 'water',
    price: 15, effect: 'water', effectValue: 10, levelRequired: 1,
    description: '浇水加速生长10%'
  },
  dog_food: {
    id: 'dog_food', name: '狗粮', emoji: '🦴', type: 'dog_food',
    price: 50, effect: 'guard', effectValue: 1, levelRequired: 3,
    description: '喂养看门狗，防止偷菜'
  },
};

// ============ 等级配置 ============
export interface LevelConfig {
  level: number;
  expRequired: number;
  totalExp: number;
  plotsUnlocked: number;
  reward: string;
}

export const LEVELS: LevelConfig[] = [
  { level: 1, expRequired: 0, totalExp: 0, plotsUnlocked: 6, reward: '初始6块地' },
  { level: 2, expRequired: 50, totalExp: 50, plotsUnlocked: 7, reward: '解锁白菜种子' },
  { level: 3, expRequired: 100, totalExp: 150, plotsUnlocked: 8, reward: '解锁胡萝卜和小麦' },
  { level: 4, expRequired: 200, totalExp: 350, plotsUnlocked: 9, reward: '解锁番茄种子' },
  { level: 5, expRequired: 300, totalExp: 650, plotsUnlocked: 10, reward: '解锁玉米和高级化肥' },
  { level: 6, expRequired: 500, totalExp: 1150, plotsUnlocked: 11, reward: '解锁土豆种子' },
  { level: 7, expRequired: 700, totalExp: 1850, plotsUnlocked: 12, reward: '解锁向日葵' },
  { level: 8, expRequired: 1000, totalExp: 2850, plotsUnlocked: 13, reward: '解锁草莓种子' },
  { level: 9, expRequired: 1500, totalExp: 4350, plotsUnlocked: 14, reward: '解锁玫瑰种子' },
  { level: 10, expRequired: 2000, totalExp: 6350, plotsUnlocked: 15, reward: '解锁西瓜种子' },
  { level: 11, expRequired: 3000, totalExp: 9350, plotsUnlocked: 16, reward: '额外地块' },
  { level: 12, expRequired: 4000, totalExp: 13350, plotsUnlocked: 17, reward: '解锁葡萄种子' },
  { level: 13, expRequired: 5500, totalExp: 18850, plotsUnlocked: 18, reward: '额外地块' },
  { level: 14, expRequired: 7000, totalExp: 25850, plotsUnlocked: 19, reward: '额外地块' },
  { level: 15, expRequired: 9000, totalExp: 34850, plotsUnlocked: 20, reward: '额外地块' },
];

// ============ 成就配置 ============
export interface AchievementConfig {
  id: string;
  name: string;
  emoji: string;
  description: string;
  condition: { type: string; target: number };
  reward: { coins: number; exp: number };
}

export const ACHIEVEMENTS: AchievementConfig[] = [
  { id: 'first_harvest', name: '初次收获', emoji: '🌱', description: '第一次收获作物', condition: { type: 'harvest_count', target: 1 }, reward: { coins: 50, exp: 20 } },
  { id: 'harvest_10', name: '小有所成', emoji: '🌿', description: '累计收获10次', condition: { type: 'harvest_count', target: 10 }, reward: { coins: 100, exp: 50 } },
  { id: 'harvest_50', name: '丰收季节', emoji: '🌳', description: '累计收获50次', condition: { type: 'harvest_count', target: 50 }, reward: { coins: 500, exp: 200 } },
  { id: 'harvest_100', name: '农场大师', emoji: '🏆', description: '累计收获100次', condition: { type: 'harvest_count', target: 100 }, reward: { coins: 1000, exp: 500 } },
  { id: 'rich_1000', name: '小康之家', emoji: '💰', description: '累计赚取1000金币', condition: { type: 'total_earned', target: 1000 }, reward: { coins: 200, exp: 100 } },
  { id: 'rich_10000', name: '农场富翁', emoji: '💎', description: '累计赚取10000金币', condition: { type: 'total_earned', target: 10000 }, reward: { coins: 1000, exp: 500 } },
  { id: 'help_10', name: '热心邻居', emoji: '🤝', description: '帮助好友10次', condition: { type: 'help_count', target: 10 }, reward: { coins: 100, exp: 50 } },
  { id: 'steal_10', name: '偷菜高手', emoji: '🦊', description: '偷菜10次', condition: { type: 'steal_count', target: 10 }, reward: { coins: 150, exp: 80 } },
  { id: 'level_5', name: '初出茅庐', emoji: '⭐', description: '达到5级', condition: { type: 'level', target: 5 }, reward: { coins: 200, exp: 100 } },
  { id: 'level_10', name: '农场老手', emoji: '🌟', description: '达到10级', condition: { type: 'level', target: 10 }, reward: { coins: 500, exp: 300 } },
];

// ============ 任务配置 ============
export interface QuestConfig {
  id: string;
  name: string;
  emoji: string;
  description: string;
  type: 'daily' | 'newbie';
  condition: { type: string; target: number };
  reward: { coins: number; exp: number; items?: { id: string; count: number }[] };
}

export const QUESTS: QuestConfig[] = [
  { id: 'daily_harvest_3', name: '勤劳收获', emoji: '🌾', description: '收获3次作物', type: 'daily', condition: { type: 'daily_harvest', target: 3 }, reward: { coins: 50, exp: 20 } },
  { id: 'daily_plant_5', name: '辛勤播种', emoji: '🌱', description: '种植5棵作物', type: 'daily', condition: { type: 'daily_plant', target: 5 }, reward: { coins: 40, exp: 15 } },
  { id: 'daily_help_2', name: '助人为乐', emoji: '🤝', description: '帮助好友2次', type: 'daily', condition: { type: 'daily_help', target: 2 }, reward: { coins: 30, exp: 10 } },
  { id: 'daily_steal_2', name: '顺手牵羊', emoji: '🦊', description: '偷菜2次', type: 'daily', condition: { type: 'daily_steal', target: 2 }, reward: { coins: 40, exp: 15 } },
  { id: 'daily_sell_3', name: '市场交易', emoji: '💰', description: '出售3件农产品', type: 'daily', condition: { type: 'daily_sell', target: 3 }, reward: { coins: 30, exp: 10 } },
  { id: 'newbie_plant', name: '第一步', emoji: '🌱', description: '种植你的第一棵作物', type: 'newbie', condition: { type: 'plant_count', target: 1 }, reward: { coins: 100, exp: 30 } },
  { id: 'newbie_harvest', name: '第一桶金', emoji: '💰', description: '收获并出售第一棵作物', type: 'newbie', condition: { type: 'sell_count', target: 1 }, reward: { coins: 200, exp: 50, items: [{ id: 'fertilizer', count: 3 }] } },
  { id: 'newbie_friend', name: '社交达人', emoji: '👥', description: '首次访问好友农场', type: 'newbie', condition: { type: 'visit_count', target: 1 }, reward: { coins: 50, exp: 20 } },
];

// ============ AI好友配置 ============
export interface FriendConfig {
  id: string;
  name: string;
  emoji: string;
  personality: string;
  level: number;
  dogActive: boolean;
}

export const AI_FRIENDS: FriendConfig[] = [
  { id: 'friend_1', name: '小花', emoji: '👧', personality: '活泼开朗', level: 5, dogActive: false },
  { id: 'friend_2', name: '大壮', emoji: '👦', personality: '憨厚老实', level: 8, dogActive: true },
  { id: 'friend_3', name: '美美', emoji: '👩', personality: '精明能干', level: 12, dogActive: true },
  { id: 'friend_4', name: '老王', emoji: '👨', personality: '悠闲自在', level: 6, dogActive: false },
  { id: 'friend_5', name: '小丽', emoji: '👧', personality: '温柔善良', level: 3, dogActive: false },
  { id: 'friend_6', name: '阿强', emoji: '👦', personality: '勤劳朴实', level: 10, dogActive: true },
];

// ============ 天气配置 ============
export type WeatherType = 'sunny' | 'cloudy' | 'rainy' | 'snowy';

export interface WeatherConfig {
  type: WeatherType;
  name: string;
  emoji: string;
  effect: string;
  growthModifier: number;
}

export const WEATHERS: Record<WeatherType, WeatherConfig> = {
  sunny: { type: 'sunny', name: '晴天', emoji: '☀️', effect: '正常生长', growthModifier: 1.0 },
  cloudy: { type: 'cloudy', name: '阴天', emoji: '☁️', effect: '略微减缓', growthModifier: 0.9 },
  rainy: { type: 'rainy', name: '雨天', emoji: '🌧️', effect: '自动浇水，加速', growthModifier: 1.3 },
  snowy: { type: 'snowy', name: '雪天', emoji: '❄️', effect: '生长缓慢', growthModifier: 0.6 },
};

// ============ 地块状态 ============
export type PlotStatus = 'empty' | 'plowed' | 'seeded' | 'growing' | 'ripe' | 'withered';

export type PestType = 'weed' | 'bug' | 'none';

// ============ 游戏常量 ============
export const GAME_CONSTANTS = {
  DEFAULT_PLAYER_ID: 1,
  MAX_PLOTS: 20,
  RANDOM_EVENT_CHANCE: 0.05,  // 5%概率触发随机事件
  TIMER_EVENT_CHANCE: 0.10,   // 10%概率定时触发
  STEAL_COOLDOWN: 3600,       // 偷菜冷却1小时（秒）
  HELP_COOLDOWN: 1800,        // 帮助冷却30分钟（秒）
  WEATHER_INTERVAL: 1800,     // 天气更新间隔30分钟（秒）
  FRIEND_FARM_REFRESH: 3600,  // 好友农场刷新间隔1小时（秒）
  CHECKIN_REWARD: 100,        // 签到奖励金币
  TIMER_INTERVAL: 300000,     // 定时任务间隔5分钟（毫秒）
};
