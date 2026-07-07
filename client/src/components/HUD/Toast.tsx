/**
 * 阳光牧场 - Toast消息提示组件
 * 固定在右上角，从右侧滑入，3秒后自动消失
 */
import React, { useEffect, useState } from 'react';
import { useGameStore } from '../../stores/gameStore';

// Toast颜色映射
const TOAST_STYLES: Record<string, string> = {
  success: 'bg-green-500 text-white',
  error: 'bg-red-500 text-white',
  info: 'bg-blue-500 text-white',
};

const TOAST_ICONS: Record<string, string> = {
  success: '✅',
  error: '❌',
  info: 'ℹ️',
};

const ToastItem: React.FC<{
  id: string;
  message: string;
  type: string;
  onRemove: (id: string) => void;
}> = ({ id, message, type, onRemove }) => {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // 进入动画
    requestAnimationFrame(() => setVisible(true));

    // 2.5秒后开始退出动画
    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, 2500);

    // 3秒后移除
    const removeTimer = setTimeout(() => {
      onRemove(id);
    }, 3000);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, [id, onRemove]);

  return (
    <div
      className={`
        flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg min-w-[200px] max-w-[320px]
        transition-all duration-300 ease-out
        ${TOAST_STYLES[type] || TOAST_STYLES.info}
        ${visible && !exiting ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
      `}
    >
      <span className="text-lg">{TOAST_ICONS[type] || 'ℹ️'}</span>
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};

const Toast: React.FC = () => {
  const { toastMessages, removeToast } = useGameStore();

  return (
    <div className="fixed top-24 right-4 z-[100] flex flex-col gap-2">
      {toastMessages.map((toast) => (
        <ToastItem
          key={toast.id}
          id={toast.id}
          message={toast.message}
          type={toast.type}
          onRemove={removeToast}
        />
      ))}
    </div>
  );
};

export default Toast;
