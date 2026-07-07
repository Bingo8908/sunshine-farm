/**
 * 阳光牧场 - API服务层
 * 封装所有后端API调用
 */

const BASE_URL = '/api';

class FarmAPI {
  /**
   * 通用请求方法
   */
  private async request(url: string, options?: RequestInit): Promise<any> {
    const response = await fetch(`${BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: '请求失败' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // ============ 农场相关 ============

  /** 获取农场数据 */
  async getFarm(): Promise<any> {
    return this.request('/farm');
  }

  /** 翻地 */
  async plow(plotIndex: number): Promise<any> {
    return this.request('/farm/plow', {
      method: 'POST',
      body: JSON.stringify({ plot_index: plotIndex }),
    });
  }

  /** 播种 */
  async plant(plotIndex: number, cropId: string): Promise<any> {
    return this.request('/farm/plant', {
      method: 'POST',
      body: JSON.stringify({ plot_index: plotIndex, crop_id: cropId }),
    });
  }

  /** 浇水 */
  async water(plotIndex: number): Promise<any> {
    return this.request('/farm/water', {
      method: 'POST',
      body: JSON.stringify({ plot_index: plotIndex }),
    });
  }

  /** 施肥 */
  async fertilize(plotIndex: number, itemId: string): Promise<any> {
    return this.request('/farm/fertilize', {
      method: 'POST',
      body: JSON.stringify({ plot_index: plotIndex, item_id: itemId }),
    });
  }

  /** 收获 */
  async harvest(plotIndex: number): Promise<any> {
    return this.request('/farm/harvest', {
      method: 'POST',
      body: JSON.stringify({ plot_index: plotIndex }),
    });
  }

  /** 除虫 */
  async removePest(plotIndex: number): Promise<any> {
    return this.request('/farm/remove-pest', {
      method: 'POST',
      body: JSON.stringify({ plot_index: plotIndex }),
    });
  }

  /** 除草 */
  async removeWeed(plotIndex: number): Promise<any> {
    return this.request('/farm/remove-weed', {
      method: 'POST',
      body: JSON.stringify({ plot_index: plotIndex }),
    });
  }

  // ============ 商店相关 ============

  /** 获取商店种子列表 */
  async getShopSeeds(): Promise<any> {
    return this.request('/shop/seeds');
  }

  /** 获取商店道具列表 */
  async getShopItems(): Promise<any> {
    return this.request('/shop/items');
  }

  /** 购买物品 */
  async buyItem(itemType: string, itemId: string, quantity: number): Promise<any> {
    return this.request('/shop/buy', {
      method: 'POST',
      body: JSON.stringify({ item_type: itemType, item_id: itemId, quantity }),
    });
  }

  /** 出售作物 */
  async sellCrop(cropId: string, quantity: number): Promise<any> {
    return this.request('/shop/sell', {
      method: 'POST',
      body: JSON.stringify({ crop_id: cropId, quantity }),
    });
  }

  // ============ 玩家相关 ============

  /** 获取玩家信息 */
  async getPlayer(): Promise<any> {
    return this.request('/player');
  }

  /** 获取背包物品 */
  async getInventory(): Promise<any> {
    return this.request('/player/inventory');
  }

  /** 一键出售所有作物 */
  async sellAll(): Promise<any> {
    return this.request('/player/sell-all', { method: 'POST' });
  }

  /** 获取成就列表 */
  async getAchievements(): Promise<any> {
    return this.request('/player/achievements');
  }

  /** 获取任务列表 */
  async getQuests(): Promise<any> {
    return this.request('/player/quests');
  }

  // ============ 社交相关 ============

  /** 获取好友列表 */
  async getFriends(): Promise<any> {
    return this.request('/friends');
  }

  /** 获取好友农场 */
  async getFriendFarm(friendId: string): Promise<any> {
    return this.request(`/friends/${friendId}/farm`);
  }

  /** 偷菜 */
  async stealCrop(friendId: string, plotIndex: number): Promise<any> {
    return this.request(`/friends/${friendId}/steal`, {
      method: 'POST',
      body: JSON.stringify({ plot_index: plotIndex }),
    });
  }

  /** 帮助好友 */
  async helpFriend(friendId: string, helpType: string): Promise<any> {
    return this.request(`/friends/${friendId}/help`, {
      method: 'POST',
      body: JSON.stringify({ help_type: helpType }),
    });
  }

  /** 获取通知 */
  async getNotifications(): Promise<any> {
    return this.request('/notifications');
  }

  // ============ 游戏系统 ============

  /** 获取天气 */
  async getWeather(): Promise<any> {
    return this.request('/game/weather');
  }

  /** 每日签到 */
  async checkin(): Promise<any> {
    return this.request('/game/checkin', { method: 'POST' });
  }

  /** 获取排行榜 */
  async getLeaderboard(): Promise<any> {
    return this.request('/game/leaderboard');
  }
}

export const api = new FarmAPI();
