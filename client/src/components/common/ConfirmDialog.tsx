import React from 'react';

// 确认对话框接口
interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * 确认对话框组件
 * 用于需要用户确认的操作（购买、出售等）
 */
const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 animate-[fadeIn_0.15s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 标题 */}
        <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>

        {/* 消息内容 */}
        <p className="text-gray-600 mb-6 leading-relaxed">{message}</p>

        {/* 按钮区域 */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-green-500 text-white hover:bg-green-600 transition-colors font-medium shadow-md"
          >
            确认
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
