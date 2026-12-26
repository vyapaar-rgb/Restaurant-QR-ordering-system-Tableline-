import React from 'react';
import { useApp } from '../../context/AppContext';
import { X, Bell, Droplets, Flame, Receipt, UserCheck } from 'lucide-react';

export const WaiterCallModal: React.FC = () => {
  const { isWaiterModalOpen, setIsWaiterModalOpen, tableNumber, requestWaiterService } = useApp();

  if (!isWaiterModalOpen) return null;

  const actions = [
    {
      type: 'call' as const,
      title: 'Call Waiter',
      desc: 'Staff will visit your table',
      icon: UserCheck,
    },
    {
      type: 'water' as const,
      title: 'Drinking Water',
      desc: 'Fresh glasses & bottle',
      icon: Droplets,
    },
    {
      type: 'chutney' as const,
      title: 'Extra Chutney / Dip',
      desc: 'Fiery red & mint dip',
      icon: Flame,
    },
    {
      type: 'bill' as const,
      title: 'Request Table Bill',
      desc: 'Ready to pay Cash / UPI',
      icon: Receipt,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#102A22]/55 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5 shadow-card border border-[#E3DFD4] animate-slide-up space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E3DFD4]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EAF1EC] text-[#173D32] flex items-center justify-center">
              <Bell className="w-4 h-4 text-[#3B7657]" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-[#173D32] text-[15px]">
                Table {tableNumber} Assistance
              </h3>
              <p className="text-[12px] text-[#777D77]">
                Notify your floor captain or server
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsWaiterModalOpen(false)}
            className="w-8 h-8 rounded-lg hover:bg-[#F8F6F0] text-[#777D77] hover:text-[#202722] flex items-center justify-center transition-colors"
            aria-label="Close assistance dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {actions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => requestWaiterService(item.type)}
                className="p-4 rounded-xl border border-[#E3DFD4] bg-[#FDFCF9] hover:bg-[#EAF1EC] hover:border-[#A9C7B4] transition-colors text-left flex flex-col gap-2.5"
              >
                <div className="w-8 h-8 rounded-lg bg-white border border-[#E3DFD4] text-[#173D32] flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#3B7657]" />
                </div>
                <div>
                  <span className="font-semibold text-[13px] text-[#202722] block">
                    {item.title}
                  </span>
                  <span className="text-[11px] text-[#777D77]">{item.desc}</span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-[#777D77] text-center">
          Alerts appear immediately on the kitchen display and admin desk.
        </p>
      </div>
    </div>
  );
};
