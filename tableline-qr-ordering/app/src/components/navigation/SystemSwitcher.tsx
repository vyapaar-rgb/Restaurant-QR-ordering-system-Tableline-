import React from 'react';
import { useApp } from '../../context/AppContext';
import { Smartphone, ChefHat, ShieldCheck, ArrowLeft, QrCode } from 'lucide-react';
import { BrandMark } from '../landing/BrandMark';

export const SystemSwitcher: React.FC = () => {
  const { currentView, setCurrentView, tableNumber, switchTable } = useApp();

  // Keep the marketing homepage free of any secondary toolbar
  if (currentView === 'home') {
    return null;
  }

  return (
    <div className="bg-[#102A22] text-[#F8F6F0] border-b border-[#234C38] text-xs py-2 px-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Back to Home + Brand */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setCurrentView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-[#D4E3D9] hover:text-white transition-colors pr-3 border-r border-white/15"
            title="Back to homepage"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              <BrandMark variant="light" size="sm" />
            </span>
            <span className="sm:hidden font-medium">Home</span>
          </button>

          <div className="flex items-center bg-[#173D32] p-0.5 rounded-lg border border-white/10">
            <button
              type="button"
              onClick={() => setCurrentView('customer')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium text-[11.5px] transition-colors ${
                currentView === 'customer'
                  ? 'bg-[#F8F6F0] text-[#173D32]'
                  : 'text-[#D4E3D9] hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Customer Menu</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('kds')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium text-[11.5px] transition-colors ${
                currentView === 'kds'
                  ? 'bg-[#F8F6F0] text-[#173D32]'
                  : 'text-[#D4E3D9] hover:text-white'
              }`}
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span>Kitchen KDS</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('admin')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-medium text-[11.5px] transition-colors ${
                currentView === 'admin'
                  ? 'bg-[#F8F6F0] text-[#173D32]'
                  : 'text-[#D4E3D9] hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin &amp; Billing</span>
            </button>
          </div>
        </div>

        {/* Right: Table Switcher when viewing Customer Menu */}
        <div className="flex items-center gap-3">
          {currentView === 'customer' && (
            <div className="flex items-center gap-1.5 bg-[#173D32] px-2.5 py-1 rounded-md border border-white/15 text-[11.5px]">
              <QrCode className="w-3.5 h-3.5 text-[#A9C7B4]" />
              <span className="text-[#D4E3D9] hidden md:inline">Table:</span>
              <select
                value={tableNumber}
                onChange={(e) => switchTable(e.target.value)}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
                aria-label="Preview table number"
              >
                {Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, '0')).map((num) => (
                  <option key={num} value={num} className="bg-[#102A22] text-[#F8F6F0]">
                    Table {num}
                  </option>
                ))}
              </select>
            </div>
          )}

          <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] text-[#A9C7B4]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#558E6D]" />
            Live Workspace
          </span>
        </div>
      </div>
    </div>
  );
};
