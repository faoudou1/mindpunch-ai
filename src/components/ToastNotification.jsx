import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

// 非阻塞式悬浮 Toast 通知（不阻断评委操作）
export default function ToastNotification({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      onClose?.();
    }, toast.duration || 4800);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isWarning = toast.type === 'warning';
  const isSuccess = toast.type === 'success';

  const colorClasses = isWarning
    ? 'border-[#FFB800]/60 bg-[#1B170B]/95 text-[#FFD166] shadow-neon-amber'
    : isSuccess
    ? 'border-[#22E58B]/60 bg-[#0B1E16]/95 text-[#22E58B]'
    : 'border-[#00E5FF]/55 bg-[#0C1926]/95 text-[#7DD3FC] shadow-neon-cyan';

  const Icon = isWarning ? AlertTriangle : isSuccess ? CheckCircle2 : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-3 sm:right-5 left-3 sm:left-auto sm:max-w-sm z-50 rounded-2xl border backdrop-blur-md px-4 py-3 flex items-start gap-2.5 animate-fade-in-up ${colorClasses}`}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0 text-xs leading-relaxed text-slate-100">
        {toast.title && <div className="font-bold mb-0.5">{toast.title}</div>}
        <div className="text-slate-300 break-words">{toast.message}</div>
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
  );
}
