import React, { useState, useEffect } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { api } from '../../services/api';

// 背包tab类型
type InvTab = 'seeds' | 'crops' | 'items';

/**
 * 背包面板组件
 * 右侧滑出面板(宽度400px)
 * 包含种子、农产品、道具三个tab
 */
const InventoryPanel: React.FC = () => {
  const { showInventory, togglePanel, player, selectedSeed, selectSeed, addToast } = useGameStore();
  const [activeTab, setActiveTab] = useState<InvTab>('seeds');
  const [inventory, setInventory] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [sellingId, setSellingId] = useState<string | null>(null);

  // 加载背包数据
  const fetchInventory = async () => {
    setLoading(true);
    try {
      const data = await api.getInventory();
      setInventory(data);
    } catch (error: any) {
      addToast('加载背包失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showInventory) {
      fetchInventory();
    }
  }, [showInventory]);

  // 关闭面板
  const handleClose = () => {
    togglePanel('showInventory');
  };

  // 出售农产品
  const handleSell = async (item: any) => {
    setSellingId(item.id);
    try {
      await api.sellCrop(item.id, item.quantity || 1);
      addToast(`出售 ${item.name} 成功！获得 ${item.price * (item.quantity || 1)} 金币`, 'success');
      fetchInventory(); // 刷新背包
    } catch (error: any) {
      addToast('出售失败', 'error');
    } finally {
      setSellingId(null);
    }
  };

  // 一键出售所有农产品
  const handleSellAll = async () => {
    try {
      const result = await api.sellAll();
      const coins = result?.coins || result?.total || 0;
      addToast(`一键出售成功！获得 ${coins} 金币`, 'success');
      fetchInventory();
    } catch (error: any) {
      addToast('一键出售失败', 'error');
    }
  };

  // 选择种子
  const handleSelectSeed = (seed: any) => {
    selectSeed(seed);
    addToast(`已选择种子: ${seed.name}`, 'info');
  };

  // 获取当前tab的列表
  const getCurrentItems = () => {
    if (!inventory) return [];
    if (activeTab === 'seeds') return inventory.seeds || [];
    if (activeTab === 'crops') return inventory.crops || [];
    return inventory.items || [];
  };

  const currentItems = getCurrentItems();

  return (
    <>
      {/* 遮罩 */}
      {showInventory && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={handleClose}
        />
      )}

      {/* 右侧滑出面板 */}
      <div
        className={`fixed top-0 right-0 h-full w-[400px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          showInventory ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">🎒 背包</h2>
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500"
          >
            ✕
          </button>
        </div>

        {/* Tab切换 */}
        <div className="flex border-b border-gray-100">
          {[
            { key: 'seeds', label: '🌱 种子' },
            { key: 'crops', label: '🥕 农产品' },
            { key: 'items', label: '🔧 道具' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as InvTab)}
              className={`flex-1 py-3 text-sm font-medium transition-all relative ${
                activeTab === tab.key
                  ? 'text-green-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-green-500 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* 物品列表 */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-gray-400">
              <span className="animate-pulse">加载中...</span>
            </div>
          ) : currentItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <span className="text-4xl mb-2">🫙</span>
              <span>背包空空如也~</span>
            </div>
          ) : (
            <div className="p-3 space-y-2">
              {currentItems.map((item: any) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    // 种子tab: 选中时高亮
                    activeTab === 'seeds' && selectedSeed?.id === item.id
                      ? 'border-green-400 bg-green-50 shadow-sm'
                      : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
                  }`}
                >
                  {/* 物品图标 */}
                  <span className="text-2xl flex-shrink-0">{item.emoji || '📦'}</span>

                  {/* 物品信息 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800">{item.name}</span>
                      <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                        x{item.quantity || 1}
                      </span>
                    </div>
                    {/* 道具: 效果说明 */}
                    {activeTab === 'items' && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        {item.description || item.effect || '暂无说明'}
                      </p>
                    )}
                    {/* 农产品: 单价 */}
                    {activeTab === 'crops' && item.price && (
                      <p className="text-xs text-yellow-600 mt-0.5">
                        单价: {item.price}金币
                      </p>
                    )}
                  </div>

                  {/* 操作按钮 */}
                  {/* 种子tab: 选中按钮 */}
                  {activeTab === 'seeds' && (
                    <button
                      onClick={() => handleSelectSeed(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        selectedSeed?.id === item.id
                          ? 'bg-green-500 text-white'
                          : 'bg-green-50 text-green-600 hover:bg-green-100'
                      }`}
                    >
                      {selectedSeed?.id === item.id ? '已选中' : '选择'}
                    </button>
                  )}

                  {/* 农产品tab: 出售按钮 */}
                  {activeTab === 'crops' && (
                    <button
                      disabled={sellingId === item.id}
                      onClick={() => handleSell(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        sellingId === item.id
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-orange-500 text-white hover:bg-orange-600 shadow-sm'
                      }`}
                    >
                      {sellingId === item.id ? '出售中...' : '出售'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 底部操作区: 农产品tab显示一键出售 */}
        {activeTab === 'crops' && currentItems.length > 0 && (
          <div className="px-5 py-4 border-t border-gray-100">
            <button
              onClick={handleSellAll}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold shadow-lg hover:shadow-xl transition-all"
            >
              💰 一键出售全部
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default InventoryPanel;
