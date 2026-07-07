/**
 * 阳光牧场 - 游戏状态管理 (Zustand)
 */
import { create } from 'zustand';
import { api } from '../services/api';

// 地块接口
export interface Plot {
  plot_index: number;
  status: string;
  crop_id: string | null;
  planted_at: number | null;
  current_stage: number;
  growth_progress: number; // 0-100
  harvest_remaining: number;
  has_pest: boolean;
  has_weed: boolean;
  watered: boolean;
}

// 玩家信息
interface Player {
  id?: number;
  name: string;
  level: number;
  exp: number;
  coins: number;
  total_earned: number;
  total_harvested: number;
}

// 天气信息
interface Weather {
  type: string;
  name: string;
  emoji: string;
}

// Toast消息
interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

// 游戏状态接口
interface GameState {
  player: Player | null;
  plots: Plot[];
  inventory: any[];
  weather: Weather | null;
  currentView: 'my_farm' | 'friend_farm';
  currentFriendId: string | null;
  friendFarm: Plot[] | null;
  selectedTool: string | null;
  selectedSeed: any;
  showShop: boolean;
  showInventory: boolean;
  showFriends: boolean;
  showQuests: boolean;
  showAchievements: boolean;
  showNotifications: boolean;
  showCheckin: boolean;
  showLeaderboard: boolean;
  notifications: any[];
  toastMessages: ToastMessage[];
  loading: boolean;

  // 操作方法
  loadGameData: () => Promise<void>;
  selectTool: (tool: string | null) => void;
  selectSeed: (seedId: string) => void;
  handlePlotClick: (plotIndex: number) => Promise<void>;
  togglePanel: (panel: string) => void;
  addToast: (message: string, type: string) => void;
  removeToast: (id: string) => void;
  visitFriend: (friendId: string) => Promise<void>;
  returnToMyFarm: () => void;
  refreshFarm: () => Promise<void>;
}

export const useGameStore = create<GameState>((set, get) => ({
  // 初始状态
  player: null,
  plots: [],
  inventory: [],
  weather: null,
  currentView: 'my_farm',
  currentFriendId: null,
  friendFarm: null,
  selectedTool: null,
  selectedSeed: null,
  showShop: false,
  showInventory: false,
  showFriends: false,
  showQuests: false,
  showAchievements: false,
  showNotifications: false,
  showCheckin: false,
  showLeaderboard: false,
  notifications: [],
  toastMessages: [],
  loading: true,

  /** 加载游戏初始数据 */
  loadGameData: async () => {
    set({ loading: true });
    try {
      const [farmData, weatherData, inventoryData] = await Promise.all([
        api.getFarm(),
        api.getWeather(),
        api.getInventory(),
      ]);

      set({
        player: farmData.player,
        plots: farmData.plots || [],
        weather: weatherData as Weather,
        inventory: Array.isArray(inventoryData) ? inventoryData : (inventoryData as any).items || [],
        loading: false,
      });
    } catch (error: any) {
      get().addToast(`加载失败: ${error.message}`, 'error');
      set({ loading: false });
    }
  },

  /** 选择工具 */
  selectTool: (tool: string | null) => {
    const current = get().selectedTool;
    // 点击已选中的工具则取消选中
    set({ selectedTool: current === tool ? null : tool, selectedSeed: null });
  },

  /** 选择种子 */
  selectSeed: (seedId: string) => {
    set({ selectedSeed: seedId });
  },

  /** 处理地块点击 */
  handlePlotClick: async (plotIndex: number) => {
    const state = get();
    const { selectedTool, selectedSeed, currentView, currentFriendId } = state;

    // 好友农场模式 - 偷菜或帮忙
    if (currentView === 'friend_farm' && currentFriendId) {
      try {
        const result = await api.stealCrop(currentFriendId, plotIndex);
        get().addToast((result as any).message || '偷菜成功！', 'success');
        await get().visitFriend(currentFriendId);
      } catch (error: any) {
        get().addToast(error.message, 'error');
      }
      return;
    }

    // 自己的农场 - 根据选中工具执行操作
    if (!selectedTool) {
      get().addToast('请先选择一个工具', 'info');
      return;
    }

    try {
      let result: any;
      switch (selectedTool) {
        case 'plow':
          result = await api.plow(plotIndex);
          get().addToast('翻地完成！', 'success');
          break;
        case 'plant':
          if (!selectedSeed) {
            get().addToast('请先选择种子', 'info');
            return;
          }
          result = await api.plant(plotIndex, selectedSeed);
          get().addToast('播种成功！', 'success');
          break;
        case 'water':
          result = await api.water(plotIndex);
          get().addToast('浇水完成！', 'success');
          break;
        case 'fertilize':
          result = await api.fertilize(plotIndex, 'fertilizer');
          get().addToast('施肥完成！', 'success');
          break;
        case 'harvest':
          result = await api.harvest(plotIndex);
          get().addToast('收获成功！', 'success');
          break;
        case 'pest':
          result = await api.removePest(plotIndex);
          get().addToast('除虫完成！', 'success');
          break;
        case 'weed':
          result = await api.removeWeed(plotIndex);
          get().addToast('除草完成！', 'success');
          break;
        default:
          get().addToast('未知工具', 'error');
          return;
      }

      // 刷新农场数据
      await get().refreshFarm();
    } catch (error: any) {
      get().addToast(error.message, 'error');
    }
  },

  /** 切换面板显示 */
  togglePanel: (panel: string) => {
    const panelMap: Record<string, string> = {
      shop: 'showShop',
      inventory: 'showInventory',
      friends: 'showFriends',
      quests: 'showQuests',
      achievements: 'showAchievements',
      notifications: 'showNotifications',
      checkin: 'showCheckin',
      leaderboard: 'showLeaderboard',
    };

    const stateKey = panelMap[panel];
    if (!stateKey) return;

    const currentState = get() as any;
    const newValue = !currentState[stateKey];

    // 关闭所有面板，然后打开目标面板
    set({
      showShop: false,
      showInventory: false,
      showFriends: false,
      showQuests: false,
      showAchievements: false,
      showNotifications: false,
      showCheckin: false,
      showLeaderboard: false,
      [stateKey]: newValue,
    });
  },

  /** 添加Toast消息 */
  addToast: (message: string, type: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const toast = { id, message, type: type as ToastMessage['type'] };
    const current = get().toastMessages;

    // 最多同时3条
    const newToasts = [...current, toast].slice(-3);
    set({ toastMessages: newToasts });

    // 3秒后自动移除
    setTimeout(() => {
      get().removeToast(id);
    }, 3000);
  },

  /** 移除Toast */
  removeToast: (id: string) => {
    set((state) => ({
      toastMessages: state.toastMessages.filter((t) => t.id !== id),
    }));
  },

  /** 访问好友农场 */
  visitFriend: async (friendId: string) => {
    try {
      const data = await api.getFriendFarm(friendId);
      set({
        currentView: 'friend_farm',
        currentFriendId: friendId,
        friendFarm: (data as any).plots || [],
      });
    } catch (error: any) {
      get().addToast(`访问好友失败: ${error.message}`, 'error');
    }
  },

  /** 返回自己的农场 */
  returnToMyFarm: () => {
    set({
      currentView: 'my_farm',
      currentFriendId: null,
      friendFarm: null,
    });
  },

  /** 刷新农场数据 */
  refreshFarm: async () => {
    try {
      const farmData = await api.getFarm();
      set({
        player: farmData.player,
        plots: farmData.plots || [],
      });
    } catch (error: any) {
      // 静默失败，避免频繁toast
      console.error('刷新失败:', error.message);
    }
  },
}));
