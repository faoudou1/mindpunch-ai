import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

// 顶部居中显性但非阻塞的悬浮 Toast 通知（外层 flex 居中，避免 animate-fade-in-up 覆盖 translateX(-50%)）
export default function ToastNotification({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      onClose?.();
    }, toast.duration || 6500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isWarning = toast.type === 'warning';
  const isSuccess = toast.type === 'success';

  const colorClasses = isWarning
    ? 'border-[#D9381E] bg-[#FEF5D6] text-[#141414]'
    : isSuccess
    ? 'border-[#141414] bg-[#E6F2EE] text-[#141414]'
    : 'border-[#141414] bg-[#FFFFFF] text-[#141414]';

  const iconBg = isWarning ? 'bg-[#D9381E] text-white' : isSuccess ? 'bg-[#0F6A4F] text-white' : 'bg-[#141414] text-[#F5B700]';
  const Icon = isWarning ? AlertTriangle : isSuccess ? CheckCircle2 : Info;

  return (
    <div className="fixed top-20 inset-x-0 z-[60] px-3 flex justify-center pointer-events-none">
      <div
        role="alert"
        aria-live="assertive"
        className={`pointer-events-auto w-full max-w-md border-[3px] shadow-[5px_5px_0_#141414] px-3.5 py-3 flex items-start gap-3 animate-fade-in-up ${colorClasses}`}
      >
        <div className={`w-7 h-7 border-2 border-[#141414] flex items-center justify-center shrink-0 mt-0.5 ${iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0 text-xs sm:text-sm leading-relaxed">
          {toast.title && (
            <div className={`font-display font-black mb-0.5 ${isWarning ? 'text-[#D9381E]' : 'text-[#141414]'}`}>
              {toast.title}
            </div>
          )}
          <div className="text-[#141414]/85 text-xs font-medium break-words">{toast.message}</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="shrink-0 w-6 h-6 border-2 border-[#141414] bg-[#FFFFFF] hover:bg-[#141414] hover:text-white flex items-center justify-center transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
