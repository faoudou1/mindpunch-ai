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
    ? 'border-[#FF3B5C]/75 bg-[#1F0F16]/95 text-[#FFD166] shadow-[0_0_28px_rgba(255,59,92,0.35)]'
    : isSuccess
    ? 'border-[#22E58B]/60 bg-[#0B1E16]/95 text-[#22E58B]'
    : 'border-[#00E5FF]/55 bg-[#0C1926]/95 text-[#7DD3FC] shadow-neon-cyan';

  const Icon = isWarning ? AlertTriangle : isSuccess ? CheckCircle2 : Info;

  return (
    <div className="fixed top-20 inset-x-0 z-[60] px-3 flex justify-center pointer-events-none">
      <div
        role="alert"
        aria-live="assertive"
        className={`pointer-events-auto w-full max-w-md rounded-2xl border-2 backdrop-blur-md px-4 py-3.5 flex items-start gap-3 animate-fade-in-up ${colorClasses}`}
      >
        <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${isWarning ? 'text-[#FF3B5C]' : ''}`} />
        <div className="flex-1 min-w-0 text-xs sm:text-sm leading-relaxed text-slate-100">
          {toast.title && (
            <div className={`font-display font-bold mb-0.5 ${isWarning ? 'text-[#FFB800]' : ''}`}>
              {toast.title}
            </div>
          )}
          <div className="text-slate-200 text-xs break-words">{toast.message}</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="shrink-0 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
