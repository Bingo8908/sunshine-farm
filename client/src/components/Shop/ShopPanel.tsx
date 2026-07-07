import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import ConfirmDialog from '../common/ConfirmDialog';
import { useGameStore } from '../../stores/gameStore';
import { api } from '../../services/api';

// 种子分类
const seedCategories = [
  { key: 'all', label: '全部' },
  { key: 'vegetable', label: '🥕蔬菜' },
  { key: 'fruit', label: '🍓水果' },
  { key: 'flower', label: '🌸花卉' },
  { key: 'economy', label: '🌾经济' },
];

/**
 * 商店面板组件
 * 全屏遮罩弹窗，包含种子商店和道具商店
 */
const ShopPanel: React.FC = () => {
  const { showShop, togglePanel, player, addToast } = useGameStore();

  // 当前tab: seeds | items
  const [activeTab, setActiveTab] = useState<'seeds' | 'items'>('seeds');
  // 种子分类筛选
  const [seedFilter, setSeedFilter] = useState('all');
  // 商店数据
  const [seeds, setSeeds] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 购买确认
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [buyTarget, setBuyTarget] = useState<any>(null);
  const [buyQty, setBuyQty] = useState(1);

  // 加载商店数据
  const fetchShopData = async () => {
    setLoading(true);
    try {
      const [seedData, itemData] = await Promise.all([
        api.getShopSeeds(),
        api.getShopItems(),
      ]);
      setSeeds(seedData || []);
      setItems(itemData || []);
    } catch (error: any) {
      addToast('加载商店数据失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showShop) {
      fetchShopData();
    }
  }, [showShop]);

  // 关闭面板
  const handleClose = () => {
    togglePanel('showShop');
    setBuyTarget(null);
    setBuyQty(1);
  };

  // 点击购买
  const handleBuy = (target: any) => {
    setBuyTarget(target);
    setBuyQty(1);
    setConfirmOpen(true);
  };

  // 确认购买
  const handleConfirmBuy = async () => {
    if (!buyTarget) return;
    try {
      const type = activeTab === 'seeds' ? 'seed' : 'item';
      await api.buyItem(type, buyTarget.id, buyQty);
      addToast(`购买成功！${buyTarget.name} x${buyQty}`, 'success');
      setConfirmOpen(false);
      setBuyTarget(null);
      setBuyQty(1);
    } catch (error: any) {
      const msg = error?.response?.data?.message || error?.message || '购买失败';
      addToast(msg, 'error');
    }
  };

  // 过滤种子列表
  const filteredSeeds = seedFilter === 'all'
    ? seeds
    : seeds.filter((s) => s.category === seedFilter);

  // 判断是否达到等级要求
  const isLocked = (seed: any) => {
    return player && seed.required_level && player.level < seed.required_level;
  };

  return (
    <>
      <Modal isOpen={showShop} onClose={handleClose} title="🏪 商店" width="max-w-3xl">
        {/* Tab切换 */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => { setActiveTab('seeds'); setSeedFilter('all'); }}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'seeds'
                ? 'bg-green-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            🌱 种子商店
          </button>
          <button
            onClick={() => setActiveTab('items')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'items'
                ? 'bg-green-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            🔧 道具商店
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-gray-400">
            <span className="animate-pulse">加载中...</span>
          </div>
        ) : (
          <>
            {/* 种子商店 */}
            {activeTab === 'seeds' && (
              <>
                {/* 分类筛选 */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {seedCategories.map((cat) => (
                    <button
                      key={cat.key}
                      onClick={() => setSeedFilter(cat.key)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        seedFilter === cat.key
                          ? 'bg-green-100 text-green-700 ring-1 ring-green-300'
                          : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* 种子卡片列表 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredSeeds.map((seed) => {
                    const locked = isLocked(seed);
                    return (
                      <div
                        key={seed.id}
                        className={`relative border rounded-xl p-4 flex gap-3 items-start transition-all ${
                          locked
                            ? 'bg-gray-50 border-gray-200 opacity-60'
                            : 'bg-white border-gray-100 hover:shadow-md hover:border-green-200'
                        }`}
                      >
                        {/* emoji图标 */}
                        <div className="text-3xl flex-shrink-0">
                          {seed.emoji || '🌱'}
                        </div>

                        {/* 种子信息 */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-800">{seed.name}</span>
                            {locked && (
                              <span className="text-xs bg-red-100 text-red-500 px-2 py-0.5 rounded-full">
                                🔒 需要Lv.{seed.required_level}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 mt-1">
                            <span>💰 售价: {seed.price}金币</span>
                            <span>⏱️ {seed.grow_time || seed.growTime}分钟</span>
                            <span>🔄 {seed.harvest_count || seed.harvestCount || 1}次收获</span>
                            <span>⭐ {seed.experience || seed.exp || 0}经验</span>
                          </div>
                        </div>

                        {/* 购买按钮 */}
                        <button
                          disabled={locked}
                          onClick={() => handleBuy(seed)}
                          className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                            locked
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : 'bg-green-500 text-white hover:bg-green-600 shadow-md hover:shadow-lg'
                          }`}
                        >
                          购买
                        </button>
                      </div>
                    );
                  })}
                </div>

                {filteredSeeds.length === 0 && (
                  <div className="text-center py-8 text-gray-400">该分类暂无种子</div>
                )}
              </>
            )}

            {/* 道具商店 */}
            {activeTab === 'items' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="border border-gray-100 rounded-xl p-4 flex gap-3 items-start bg-white hover:shadow-md hover:border-green-200 transition-all"
                  >
                    <div className="text-3xl flex-shrink-0">
                      {item.emoji || '🔧'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-gray-800">{item.name}</span>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.description || item.effect || '暂无说明'}
                      </p>
                      <span className="text-xs text-yellow-600 font-medium">
                        💰 {item.price}金币
                      </span>
                    </div>
                    <button
                      onClick={() => handleBuy(item)}
                      className="flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-bold bg-green-500 text-white hover:bg-green-600 shadow-md hover:shadow-lg transition-all"
                    >
                      购买
                    </button>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="col-span-2 text-center py-8 text-gray-400">暂无道具</div>
                )}
              </div>
            )}
          </>
        )}

        {/* 底部金币 */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
          <span className="text-lg font-bold text-yellow-600">
            💰 当前金币: {player?.coins ?? 0}
          </span>
        </div>
      </Modal>

      {/* 购买确认弹窗 */}
      {confirmOpen && buyTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => { setConfirmOpen(false); setBuyTarget(null); }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl p-6 w-80 animate-[fadeIn_0.15s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-gray-800 mb-3">
              购买 {buyTarget.emoji} {buyTarget.name}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              单价: {buyTarget.price}金币
            </p>

            {/* 数量选择器 */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <button
                onClick={() => setBuyQty(Math.max(1, buyQty - 1))}
                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 font-bold text-gray-600 transition-colors"
              >
                −
              </button>
              <span className="text-2xl font-bold text-gray-800 min-w-[2ch] text-center">
                {buyQty}
              </span>
              <button
                onClick={() => setBuyQty(buyQty + 1)}
                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 font-bold text-gray-600 transition-colors"
              >
                +
              </button>
            </div>

            <p className="text-center text-sm text-gray-500 mb-5">
              总计: <span className="font-bold text-yellow-600">{buyTarget.price * buyQty}</span> 金币
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setConfirmOpen(false); setBuyTarget(null); }}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
              >
                取消
              </button>
              <button
                onClick={handleConfirmBuy}
                className="px-4 py-2 rounded-xl bg-green-500 text-white hover:bg-green-600 transition-colors font-medium shadow-md"
              >
                确认购买
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ShopPanel;
