import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (!toasts || toasts.length === 0) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-[#3B7657] shrink-0 mt-0.5" />,
    error: <AlertCircle className="w-4 h-4 text-[#A44234] shrink-0 mt-0.5" />,
    info: <Info className="w-4 h-4 text-[#173D32] shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-4 h-4 text-[#B57B2E] shrink-0 mt-0.5" />,
  };

  const bgStyles = {
    success: 'border-[#A9C7B4] bg-white',
    error: 'border-[#E0B8B2] bg-white',
    info: 'border-[#D4CCBB] bg-white',
    warning: 'border-[#E4CDA8] bg-white',
  };

  return (
    <div className="fixed bottom-5 right-4 sm:right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-3 p-3.5 rounded-xl border shadow-soft transition-all duration-200 pointer-events-auto animate-slide-left ${bgStyles[t.type]}`}
        >
          {icons[t.type]}
          <div className="flex-1 min-w-0">
            <h4 className="text-[12.5px] font-semibold text-[#202722] leading-tight">
              {t.title}
            </h4>
            {t.message && (
              <p className="text-[11.5px] text-[#777D77] mt-0.5 leading-snug">
                {t.message}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => removeToast(t.id)}
            className="text-[#949A94] hover:text-[#202722] p-0.5"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
