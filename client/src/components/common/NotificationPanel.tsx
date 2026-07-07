import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { useGameStore } from '../../stores/gameStore';
import { api } from '../../services/api';

/**
 * 通知面板组件
 * 右侧下拉面板，显示通知消息列表
 */
const NotificationPanel: React.FC = () => {
  const { showNotifications, togglePanel, addToast } = useGameStore();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 获取通知类型对应的emoji
  const getTypeEmoji = (type: string) => {
    const map: Record<string, string> = {
      harvest: '🌾',
      steal: '🦊',
      help: '🤝',
      quest: '📜',
      achievement: '🏆',
      checkin: '📅',
      level_up: '⭐',
      weather: '🌤️',
      system: '📢',
    };
    return map[type] || '📌';
  };

  // 计算相对时间
  const getRelativeTime = (dateStr: string) => {
    const now = Date.now();
    const date = new Date(dateStr).getTime();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return '刚刚';
    if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}天前`;
    return new Date(dateStr).toLocaleDateString('zh-CN');
  };

  // 加载通知
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const data = await api.getNotifications();
      setNotifications(data || []);
    } catch (error: any) {
      addToast('获取通知失败', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (showNotifications) {
      fetchNotifications();
    }
  }, [showNotifications]);

  // 关闭面板
  const handleClose = () => {
    togglePanel('showNotifications');
  };

  // 全部已读
  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast('全部已读', 'success');
  };

  return (
    <div
      className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
        showNotifications ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="flex flex-col h-full">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">✉️ 通知</h2>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-blue-500 hover:text-blue-600 font-medium"
              >
                全部已读
              </button>
            )}
            <button
              onClick={handleClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 通知列表 */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-gray-400">
              <span className="animate-pulse">加载中...</span>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <span className="text-4xl mb-2">📭</span>
              <span>暂无通知</span>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {notifications.map((n, idx) => (
                <div
                  key={n.id || idx}
                  className={`px-4 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors ${
                    !n.read ? 'bg-blue-50/30' : ''
                  }`}
                >
                  {/* 未读标记 */}
                  <div className="pt-1">
                    {!n.read ? (
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    ) : (
                      <div className="w-2.5 h-2.5" />
                    )}
                  </div>

                  {/* 通知内容 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2">
                      <span className="text-lg flex-shrink-0">
                        {getTypeEmoji(n.type)}
                      </span>
                      <p className="text-sm text-gray-700 leading-relaxed break-words">
                        {n.message || n.content}
                      </p>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {getRelativeTime(n.created_at || n.time)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationPanel;
