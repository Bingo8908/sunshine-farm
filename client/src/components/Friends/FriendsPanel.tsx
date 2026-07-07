import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { useGameStore } from '../../stores/gameStore';
import { api } from '../../services/api';

/**
 * 好友面板组件
 * 右侧滑出面板，包含好友列表、访问农场、偷菜功能
 */
const FriendsPanel: React.FC = () => {
  const { showFriends, togglePanel, player, addToast } = useGameStore();
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  // 当前访问的好友
  const [visitingFriend, setVisitingFriend] = useState<any>(null);
  const [friendFarm, setFriendFarm] = useState<any>(null);
  const [farmLoading, setFarmLoading] = useState(false);
  // 偷菜结果弹窗
  const [stealResult, setStealResult] = useState<{ show: boolean; success: boolean; message: string }>({
    show: false,
    success: false,
    message: '',
  });
  // 偷菜记录
  const [stealLog, setStealLog] = useState<{ name: string; success: boolean; message: string }[]>([]);

  // 加载好友列表
  const fetchFriends = async () => {
    setLoading(true);
    try {
      const data = await api.getFriends();
      setFriends(data || []);
    } catch (error: any) {
      addToast('加载好友列表失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showFriends && !visitingFriend) {
      fetchFriends();
    }
  }, [showFriends, visitingFriend]);

  // 关闭面板
  const handleClose = () => {
    togglePanel('showFriends');
    setVisitingFriend(null);
    setFriendFarm(null);
  };

  // 访问好友农场
  const handleVisit = async (friend: any) => {
    setVisitingFriend(friend);
    setFarmLoading(true);
    try {
      const data = await api.getFriendFarm(friend.id);
      setFriendFarm(data);
    } catch (error: any) {
      addToast('加载好友农场失败', 'error');
    } finally {
      setFarmLoading(false);
    }
  };

  // 返回我的农场
  const handleReturn = () => {
    setVisitingFriend(null);
    setFriendFarm(null);
  };

  // 偷菜
  const handleSteal = async (plot: any) => {
    try {
      const result = await api.stealCrop(visitingFriend.id, plot.index || plot.id);
      const success = !result?.failed;
      const msg = success
        ? `成功偷到 ${result.crop || result.name || '作物'}！`
        : `被狗咬了！${result.message || ''}`;
      setStealResult({ show: true, success, message: msg });
      setStealLog((prev) => [{ name: visitingFriend.name, success, message: msg }, ...prev].slice(0, 20));
      if (success) {
        addToast('偷菜成功！', 'success');
      }
    } catch (error: any) {
      const msg = error?.response?.data?.message || '偷菜失败';
      setStealResult({ show: true, success: false, message: msg });
      setStealLog((prev) => [{ name: visitingFriend.name, success: false, message: msg }, ...prev].slice(0, 20));
    }
  };

  // 帮助好友（除草/除虫）
  const handleHelp = async (plot: any, type: string) => {
    try {
      await api.helpFriend(visitingFriend.id, type);
      addToast(`帮助好友${type === 'weed' ? '除草' : '除虫'}成功！`, 'success');
      // 刷新好友农场
      const data = await api.getFriendFarm(visitingFriend.id);
      setFriendFarm(data);
    } catch (error: any) {
      addToast('帮助失败', 'error');
    }
  };

  // 判断地块状态
  const isMature = (plot: any) => {
    return plot.status === 'mature' || plot.ready || plot.canSteal;
  };
  const hasPest = (plot: any) => {
    return plot.pest || plot.has_pest || plot.hasPest;
  };
  const hasWeed = (plot: any) => {
    return plot.weed || plot.has_weed || plot.hasWeed;
  };

  return (
    <>
      {/* 遮罩 */}
      {showFriends && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={handleClose}
        />
      )}

      {/* 右侧滑出面板 */}
      <div
        className={`fixed top-0 right-0 h-full w-[400px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          showFriends ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">
            {visitingFriend ? `🏡 ${visitingFriend.name} 的农场` : '👥 好友'}
          </h2>
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500"
          >
            ✕
          </button>
        </div>

        {/* 访问模式顶部 */}
        {visitingFriend && (
          <div className="px-5 py-3 bg-green-50 border-b border-green-100 flex items-center justify-between">
            <span className="text-sm text-green-700 font-medium">
              正在访问 {visitingFriend.name} 的农场
            </span>
            <button
              onClick={handleReturn}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-green-500 text-white hover:bg-green-600 transition-colors"
            >
              返回我的农场
            </button>
          </div>
        )}

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-gray-400">
              <span className="animate-pulse">加载中...</span>
            </div>
          ) : visitingFriend ? (
            /* 好友农场视图 */
            farmLoading ? (
              <div className="flex items-center justify-center py-12 text-gray-400">
                <span className="animate-pulse">加载中...</span>
              </div>
            ) : (
              <div className="p-4 space-y-4">
                {/* 好友农场地块 */}
                {friendFarm?.plots && friendFarm.plots.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3">
                    {friendFarm.plots.map((plot: any, idx: number) => (
                      <div
                        key={plot.id || idx}
                        className="relative border border-gray-200 rounded-xl p-3 bg-gradient-to-b from-amber-50 to-amber-100 text-center min-h-[100px] flex flex-col items-center justify-center"
                      >
                        {plot.crop ? (
                          <>
                            <span className="text-2xl">{plot.cropEmoji || plot.emoji || '🌱'}</span>
                            <span className="text-xs text-gray-600 mt-1">{plot.cropName || plot.name}</span>

                            {/* 偷菜按钮 */}
                            {isMature(plot) && (
                              <button
                                onClick={() => handleSteal(plot)}
                                className="mt-2 px-2 py-1 rounded-lg text-xs font-bold bg-red-500 text-white hover:bg-red-600 transition-colors animate-pulse"
                              >
                                🦊 偷菜
                              </button>
                            )}

                            {/* 帮助按钮 */}
                            {(hasPest(plot) || hasWeed(plot)) && (
                              <button
                                onClick={() => handleHelp(plot, hasPest(plot) ? 'pest' : 'weed')}
                                className="mt-2 px-2 py-1 rounded-lg text-xs font-bold bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                              >
                                {hasPest(plot) ? '🐛 除虫' : '🌿 除草'}
                              </button>
                            )}
                          </>
                        ) : (
                          <span className="text-gray-300 text-2xl">🟫</span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">好友农场空空如也</div>
                )}

                {/* 偷菜记录 */}
                {stealLog.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-bold text-gray-700 mb-2">📋 偷菜记录</h3>
                    <div className="space-y-1.5">
                      {stealLog.map((log, idx) => (
                        <div
                          key={idx}
                          className={`flex items-center gap-2 p-2 rounded-lg text-xs ${
                            log.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                          }`}
                        >
                          <span>{log.success ? '✅' : '❌'}</span>
                          <span>{log.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          ) : (
            /* 好友列表 */
            <div className="p-4 space-y-2">
              {friends.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <span className="text-4xl mb-2">👥</span>
                  <span>暂无好友</span>
                </div>
              ) : (
                friends.map((friend) => (
                  <div
                    key={friend.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-white hover:shadow-md hover:border-green-200 transition-all"
                  >
                    {/* 头像 */}
                    <div className="relative">
                      <span className="text-3xl">{friend.avatar || friend.emoji || '👤'}</span>
                      {/* 在线状态 */}
                      {friend.online && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                      )}
                    </div>

                    {/* 好友信息 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-800 truncate">{friend.name}</span>
                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                          Lv.{friend.level || 1}
                        </span>
                      </div>
                    </div>

                    {/* 访问按钮 */}
                    <button
                      onClick={() => handleVisit(friend)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-green-500 text-white hover:bg-green-600 shadow-sm transition-all"
                    >
                      访问农场
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* 偷菜结果弹窗 */}
      {stealResult.show && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setStealResult({ ...stealResult, show: false })}
        >
          <div
            className={`bg-white rounded-2xl shadow-2xl p-8 w-72 text-center animate-[fadeIn_0.2s_ease-out] ${
              stealResult.success ? '' : ''
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-5xl mb-3">
              {stealResult.success ? '🎉' : '🐕'}
            </div>
            <p className={`text-lg font-bold mb-4 ${
              stealResult.success ? 'text-green-600' : 'text-red-600'
            }`}>
              {stealResult.message}
            </p>
            <button
              onClick={() => setStealResult({ ...stealResult, show: false })}
              className="px-6 py-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium transition-colors"
            >
              知道了
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FriendsPanel;
