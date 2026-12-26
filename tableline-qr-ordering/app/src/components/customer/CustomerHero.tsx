import React from 'react';
import { useApp } from '../../context/AppContext';
import { Search, Tag, Wifi, MessageCircle, ArrowRight } from 'lucide-react';

export const CustomerHero: React.FC = () => {
  const {
    tableNumber,
    currentTable,
    searchQuery,
    setSearchQuery,
    settings,
    sessionOrders,
    sessionBill,
    setIsTrackingOpen,
  } = useApp();

  const activeRounds = sessionOrders.length;
  const cleanWa = (settings?.whatsapp || '7838956429').replace(/\D/g, '').slice(-10);

  return (
    <div className="bg-[#F8F6F0] border-b border-[#E3DFD4] px-4 pt-6 pb-6">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#3B7657]">
              <span className="font-semibold uppercase tracking-[0.06em]">
                Table {tableNumber}
              </span>
              <span className="text-[#C8CDC8]">/</span>
              <span className="text-[#777D77]">
                {currentTable?.section || 'Main Dining Area'}
              </span>
            </div>
            <h1 className="font-display font-semibold text-2xl sm:text-[32px] leading-[1.12] tracking-[-0.025em] text-[#173D32]">
              Welcome to {settings?.brandName || 'Demo Momos'}
            </h1>
            <p className="text-[13.5px] sm:text-[14px] text-[#3C443E]">
              Browse our digital menu, customize your dishes, and send orders directly to the kitchen.
            </p>
          </div>

          {activeRounds > 0 && sessionBill ? (
            <button
              type="button"
              onClick={() => setIsTrackingOpen(true)}
              className="text-left bg-white border border-[#A9C7B4] hover:border-[#3B7657] rounded-xl px-4 py-3 transition-colors flex items-center justify-between gap-5 shrink-0"
            >
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#3B7657]">
                  Active tab · {activeRounds} {activeRounds === 1 ? 'round' : 'rounds'}
                </div>
                <div className="text-[16px] font-display font-semibold text-[#173D32] tabular-nums mt-0.5">
                  ₹{sessionBill.grandTotal}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#173D32]" />
            </button>
          ) : (
            <a
              href={`https://wa.me/91${cleanWa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#173D32] bg-white hover:bg-[#EAF1EC] border border-[#E3DFD4] px-3 py-2 rounded-lg transition-colors w-fit shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#3B7657]" />
              <span>WhatsApp: {cleanWa}</span>
            </a>
          )}
        </div>

        {/* Quiet promo & Wi-Fi strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12.5px]">
          <div className="flex items-center gap-2 bg-[#EAF1EC] border border-[#D4E3D9] text-[#173D32] px-3.5 py-2.5 rounded-lg font-medium">
            <Tag className="w-3.5 h-3.5 text-[#3B7657] shrink-0" />
            <span>
              Use code <strong className="font-semibold">DEMO10</strong> for 10% off table orders above ₹199.
            </span>
          </div>
          <div className="flex items-center justify-between bg-white border border-[#E3DFD4] text-[#3C443E] px-3.5 py-2.5 rounded-lg">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Wifi className="w-3.5 h-3.5 text-[#3B7657] shrink-0" />
              <span>
                Wi-Fi: <strong className="text-[#202722]">{settings?.wifiSsid || 'Demo_Momos_Guest'}</strong>
              </span>
            </span>
            <span className="text-[11px] font-mono bg-[#F8F6F0] text-[#202722] px-2 py-0.5 rounded border border-[#E3DFD4] shrink-0 ml-2">
              {settings?.wifiPass || 'hotmomos'}
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777D77]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search steamed, kurkure, noodles, burgers, combos..."
            className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-[#D4CCBB] bg-white text-[#202722] placeholder:text-[#949A94] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#3B7657]/30 focus:border-[#3B7657] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#777D77] hover:text-[#202722] bg-[#F1EDE3] rounded-md w-5 h-5 flex items-center justify-center"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
