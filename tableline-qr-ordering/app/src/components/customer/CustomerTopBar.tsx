import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShoppingBag, Bell, Utensils, ShieldCheck, ReceiptText } from 'lucide-react';
import { BrandMark } from '../landing/BrandMark';

export const CustomerTopBar: React.FC = () => {
  const {
    tableNumber,
    isTableValidated,
    cart,
    cartGrandTotal,
    setIsCartDrawerOpen,
    setIsWaiterModalOpen,
    setIsTrackingOpen,
    sessionOrders,
    settings,
  } = useApp();

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = sessionOrders.filter(
    (o) => o.status !== 'CANCELLED' && o.status !== 'SERVED'
  ).length;

  return (
    <header className="sticky top-[49px] z-40 bg-white/95 backdrop-blur border-b border-[#E3DFD4]">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        {/* Brand & Table Badge */}
        <div className="flex items-center gap-3 min-w-0">
          <BrandMark showWordmark={false} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-[15px] tracking-[-0.02em] text-[#173D32] truncate">
                {settings?.brandName || 'Demo Momos'}
              </span>
              <span className="hidden sm:inline text-[10.5px] bg-[#EAF1EC] text-[#173D32] font-semibold px-2 py-0.5 rounded uppercase tracking-[0.04em]">
                Dine-In
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11.5px] text-[#777D77] font-medium mt-0.5">
              <span className="inline-flex items-center gap-1 text-[#202722] font-semibold">
                <Utensils className="w-3 h-3 text-[#3B7657]" />
                Table {tableNumber}
              </span>
              {isTableValidated ? (
                <span className="inline-flex items-center gap-1 text-[#3B7657] font-medium">
                  <ShieldCheck className="w-3 h-3" />
                  Verified QR
                </span>
              ) : (
                <span className="text-[10.5px] text-[#8C5B1B] bg-[#F7EEDB] px-1.5 py-0.2 rounded">
                  Demo Mode
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsWaiterModalOpen(true)}
            title="Request Waiter Assistance"
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#F8F6F0] hover:bg-[#F1EDE3] text-[#202722] text-xs font-medium transition-colors border border-[#E3DFD4]"
          >
            <Bell className="w-3.5 h-3.5 text-[#3B7657]" />
            <span className="hidden sm:inline">Assistance</span>
          </button>

          {sessionOrders.length > 0 && (
            <button
              type="button"
              onClick={() => setIsTrackingOpen(true)}
              className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#EAF1EC] hover:bg-[#D4E3D9] text-[#173D32] text-xs font-semibold border border-[#A9C7B4] transition-colors"
            >
              <ReceiptText className="w-3.5 h-3.5" />
              <span>Tab</span>
              {activeOrdersCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded bg-[#173D32] text-[#F8F6F0] text-[10px] font-semibold tabular-nums">
                  {activeOrdersCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(true)}
            className="relative flex items-center gap-2 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] px-3.5 py-2 rounded-lg font-medium text-xs transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              {totalCartItems > 0 ? `${totalCartItems} · ₹${cartGrandTotal}` : 'Cart'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
