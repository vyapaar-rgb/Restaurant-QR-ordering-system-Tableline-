import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  LayoutDashboard,
  ChefHat,
  QrCode,
  ArrowUpRight,
  Search,
  CheckCircle2,
  Receipt,
} from 'lucide-react';
import { Product, RestaurantTable, Category } from '../../types';
import { buildTableOrderUrl, generateQrDataUrl } from '../../utils/qr';

interface ProductShowcaseSectionProps {
  brandName: string;
  products: Product[];
  categories: Category[];
  tables: RestaurantTable[];
  onOpenCustomer: () => void;
  onOpenKds: () => void;
  onOpenAdmin: () => void;
}

type ShowcaseTab = 'menu' | 'admin' | 'orders' | 'qr';

const TABS: { id: ShowcaseTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'menu', label: 'Customer Mobile Menu', icon: Smartphone },
  { id: 'admin', label: 'Admin Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Order Management', icon: ChefHat },
  { id: 'qr', label: 'QR Ordering Experience', icon: QrCode },
];

export const ProductShowcaseSection: React.FC<ProductShowcaseSectionProps> = ({
  brandName,
  products,
  categories,
  tables,
  onOpenCustomer,
  onOpenKds,
  onOpenAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('menu');
  const [qrPreview, setQrPreview] = useState('');

  const table01 = tables.find((t) => t.tableNumber === '01') || tables[0];

  useEffect(() => {
    if (activeTab === 'qr') {
      const tNum = table01?.tableNumber || '01';
      const token = table01?.securityToken || 'MM-SEC-T01-9182';
      generateQrDataUrl(buildTableOrderUrl(tNum, token), {
        width: 240,
        margin: 2,
        color: { dark: '#173D32', light: '#FFFFFF' },
      }).then(setQrPreview);
    }
  }, [activeTab, table01]);

  const occupiedCount = tables.filter((t) => t.status === 'occupied' || (t.status as string) === 'active' || t.status === 'billing').length;
  const availableCount = Math.max(0, tables.length - occupiedCount);

  return (
    <section
      id="product"
      className="bg-white py-20 sm:py-24 border-b border-[#E3DFD4] scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="max-w-[640px] mb-10">
          <div className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#3B7657] mb-3">
            Inside the Product
          </div>
          <h2 className="font-display font-semibold text-[32px] sm:text-[42px] leading-[1.1] tracking-[-0.03em] text-[#173D32]">
            Explore the actual interface your guests and staff use.
          </h2>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#3C443E]">
            Every preview below reflects real data from the working{' '}
            <span className="font-medium text-[#202722]">{brandName}</span> demo
            environment. Click through to test each screen live.
          </p>
        </div>

        {/* Clean editorial underline tabs */}
        <div
          className="flex items-center gap-6 sm:gap-8 border-b border-[#E3DFD4] overflow-x-auto no-scrollbar mb-10"
          role="tablist"
          aria-label="Product showcase views"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3.5 text-[14px] font-medium whitespace-nowrap inline-flex items-center gap-2 transition-colors ${
                  active ? 'text-[#173D32]' : 'text-[#777D77] hover:text-[#202722]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#3B7657]' : 'text-[#949A94]'}`} />
                <span>{tab.label}</span>
                {active && (
                  <span className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#173D32]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Showcase Frame */}
        <div className="bg-[#F8F6F0] border border-[#E3DFD4] rounded-2xl p-6 sm:p-10">
          {activeTab === 'menu' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center animate-fade-in">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-display font-semibold text-[26px] text-[#173D32] leading-tight">
                  Designed for comfortable ordering on any phone.
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-[#3C443E]">
                  Guests land directly on their table's menu with live search,
                  veg filter, category navigation, portion sizing, chutney and
                  topping add-ons, and a built-in waiter assistance button.
                </p>
                <div className="text-[13px] text-[#777D77] space-y-1.5 border-l-2 border-[#3B7657] pl-4">
                  <div>{categories.length || 12} organized menu categories</div>
                  <div>{products.length || 16} live dishes with availability sync</div>
                  <div>Multi-round cart with coupon support (DEMO10)</div>
                </div>
                <button
                  type="button"
                  onClick={onOpenCustomer}
                  className="inline-flex items-center gap-2 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] text-[14px] font-medium px-5 py-2.5 rounded-lg transition-colors"
                >
                  <span>Launch Customer Menu</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              <div className="lg:col-span-7 flex justify-center">
                <div className="w-full max-w-[400px] bg-white border border-[#D4CCBB] rounded-[26px] shadow-device overflow-hidden">
                  <div className="px-4 py-3 bg-[#173D32] text-[#F8F6F0] flex items-center justify-between">
                    <div>
                      <div className="text-[10.5px] uppercase tracking-[0.08em] text-[#A9C7B4]">
                        Dine-in · Table 01
                      </div>
                      <div className="font-display font-semibold text-[15px]">
                        {brandName}
                      </div>
                    </div>
                    <span className="text-[11px] bg-white/15 px-2.5 py-0.5 rounded font-medium">
                      Cart
                    </span>
                  </div>
                  <div className="p-3.5 bg-[#F8F6F0] space-y-3">
                    <div className="bg-white border border-[#E3DFD4] rounded-lg px-3 py-2 flex items-center gap-2 text-[12px] text-[#777D77]">
                      <Search className="w-3.5 h-3.5" />
                      <span>Search momos, noodles, burgers...</span>
                    </div>
                    <div className="space-y-2.5">
                      {products.slice(0, 3).map((p) => (
                        <div
                          key={p.id}
                          className="bg-white border border-[#E3DFD4] rounded-xl p-2.5 flex items-center gap-3"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-14 h-14 rounded-lg object-cover shrink-0 bg-[#F1EDE3]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-semibold text-[#202722] truncate">
                              {p.name}
                            </div>
                            <div className="text-[11.5px] text-[#777D77] truncate">
                              {p.pieces || 'Full / Half available'}
                            </div>
                            <div className="mt-1 flex items-center justify-between">
                              <span className="text-[13px] font-semibold text-[#173D32] tabular-nums">
                                ₹{p.price}
                              </span>
                              <span className="text-[11px] font-semibold bg-[#EAF1EC] text-[#173D32] px-2.5 py-0.5 rounded-md">
                                Add
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center animate-fade-in">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-display font-semibold text-[26px] text-[#173D32] leading-tight">
                  Clear operational control from one calm workspace.
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-[#3C443E]">
                  Protected by admin login, the dashboard brings together live
                  table status, combined multi-round billing, dynamic UPI QR
                  settlement, menu stock controls, coupon management, CSV
                  export, and QR card printing.
                </p>
                <div className="text-[13px] text-[#777D77] border-l-2 border-[#3B7657] pl-4 space-y-1">
                  <div>Demo login: <strong className="text-[#202722]">admin</strong> / <strong className="text-[#202722]">password123</strong></div>
                  <div>Printable receipts &amp; exact-amount UPI QR</div>
                </div>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-2 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] text-[14px] font-medium px-5 py-2.5 rounded-lg transition-colors"
                >
                  <span>Open Admin Dashboard</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              <div className="lg:col-span-7">
                <div className="bg-white border border-[#D4CCBB] rounded-2xl shadow-soft overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E3DFD4] bg-[#FDFCF9] flex items-center justify-between">
                    <span className="font-display font-semibold text-[14px] text-[#173D32]">
                      {brandName} · Floor &amp; Billing Overview
                    </span>
                    <span className="text-[11px] font-medium text-[#777D77]">
                      {tables.length} tables configured
                    </span>
                  </div>
                  <div className="p-5 space-y-5">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-[#F8F6F0] border border-[#E3DFD4]">
                        <div className="text-[11.5px] text-[#777D77]">Total Tables</div>
                        <div className="font-display font-semibold text-[22px] text-[#173D32] tabular-nums mt-0.5">
                          {tables.length}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#EAF1EC] border border-[#A9C7B4]">
                        <div className="text-[11.5px] text-[#173D32]">Occupied</div>
                        <div className="font-display font-semibold text-[22px] text-[#173D32] tabular-nums mt-0.5">
                          {occupiedCount}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white border border-[#E3DFD4]">
                        <div className="text-[11.5px] text-[#777D77]">Available</div>
                        <div className="font-display font-semibold text-[22px] text-[#202722] tabular-nums mt-0.5">
                          {availableCount}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      {tables.slice(0, 10).map((t) => {
                        const active = t.status === 'occupied' || (t.status as string) === 'active' || t.status === 'billing';
                        return (
                          <div
                            key={t.id}
                            className={`p-2.5 rounded-lg border text-center ${
                              active
                                ? 'bg-[#173D32] text-[#F8F6F0] border-[#173D32]'
                                : 'bg-[#FDFCF9] text-[#202722] border-[#E3DFD4]'
                            }`}
                          >
                            <div className="text-[12.5px] font-semibold tabular-nums">
                              T{t.tableNumber}
                            </div>
                            <div
                              className={`text-[10.5px] capitalize mt-0.5 ${
                                active ? 'text-[#A9C7B4]' : 'text-[#777D77]'
                              }`}
                            >
                              {t.status}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-[#F1EDE3] flex items-center justify-between text-[12.5px] text-[#3C443E]">
                      <span className="inline-flex items-center gap-1.5">
                        <Receipt className="w-4 h-4 text-[#3B7657]" />
                        <span>Combined table bills consolidate all ordering rounds</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center animate-fade-in">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-display font-semibold text-[26px] text-[#173D32] leading-tight">
                  Keep kitchen and floor teams perfectly synchronized.
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-[#3C443E]">
                  Incoming orders chime on the Kitchen Display System with clear
                  quantities, portions, spice preferences, and dietary notes.
                  Each status step automatically updates the customer's phone.
                </p>
                <div className="text-[13px] text-[#777D77] border-l-2 border-[#3B7657] pl-4 space-y-1">
                  <div>Live table filtering and sound mute toggle</div>
                  <div>Cancellation reason tracking for order audits</div>
                </div>
                <button
                  type="button"
                  onClick={onOpenKds}
                  className="inline-flex items-center gap-2 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] text-[14px] font-medium px-5 py-2.5 rounded-lg transition-colors"
                >
                  <span>Open Kitchen KDS</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              <div className="lg:col-span-7">
                <div className="bg-[#101C18] border border-[#234C38] rounded-2xl p-5 text-[#F8F6F0] shadow-card space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-display font-semibold text-[14px]">
                      Kitchen Order Workflow
                    </span>
                    <span className="text-[11px] text-[#A9C7B4]">Real-time sync</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[11.5px]">
                    {['New Order', 'Accepted', 'Preparing', 'Ready', 'Served'].map((stage, i) => (
                      <div
                        key={stage}
                        className={`rounded-lg py-2 px-1.5 border font-medium ${
                          i === 2
                            ? 'bg-[#3B7657] border-[#3B7657] text-white'
                            : 'bg-white/5 border-white/10 text-[#D4E3D9]'
                        }`}
                      >
                        {stage}
                      </div>
                    ))}
                  </div>
                  <div className="bg-[#172822] border border-white/10 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-[12px] text-[#A9C7B4] font-medium">
                        Sample live ticket format
                      </div>
                      <div className="text-[15px] font-display font-semibold text-white mt-0.5">
                        Table 01 · Round 1 · Verified Dine-In
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#A9C7B4]">
                      <CheckCircle2 className="w-4 h-4 text-[#558E6D]" />
                      <span>Updates guest screen live</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'qr' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center animate-fade-in">
              <div className="lg:col-span-5 space-y-5">
                <h3 className="font-display font-semibold text-[26px] text-[#173D32] leading-tight">
                  Unique, tamper-checked QR cards ready to print.
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-[#3C443E]">
                  Every table receives a signed ordering URL and security token
                  so guests cannot accidentally switch table numbers by editing
                  the link. Print cards individually or as a bulk sheet.
                </p>
                <div className="text-[13px] text-[#777D77] border-l-2 border-[#3B7657] pl-4 space-y-1">
                  <div>Download high-res PNG for acrylic table stands</div>
                  <div>Regenerate table security tokens anytime from Admin</div>
                </div>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-2 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] text-[14px] font-medium px-5 py-2.5 rounded-lg transition-colors"
                >
                  <span>Open QR Studio</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              <div className="lg:col-span-7 flex justify-center">
                <div className="bg-white border border-[#D4CCBB] rounded-2xl p-7 text-center shadow-soft max-w-[300px] w-full space-y-4">
                  <div>
                    <div className="font-display font-semibold text-[18px] text-[#173D32]">
                      {brandName}
                    </div>
                    <div className="text-[11px] uppercase tracking-[0.1em] text-[#3B7657] font-semibold mt-0.5">
                      Scan to order
                    </div>
                  </div>
                  <div className="p-2.5 border border-[#E3DFD4] rounded-xl bg-[#FDFCF9] w-fit mx-auto">
                    {qrPreview ? (
                      <img
                        src={qrPreview}
                        alt="Real QR code for Table 01"
                        className="w-44 h-44"
                      />
                    ) : (
                      <div className="w-44 h-44 flex items-center justify-center text-[12px] text-[#777D77]">
                        Generating QR...
                      </div>
                    )}
                  </div>
                  <div className="bg-[#173D32] text-[#F8F6F0] text-[13px] font-semibold py-1.5 px-5 rounded-lg inline-block">
                    Table {table01?.tableNumber || '01'}
                  </div>
                  <div className="text-[11.5px] text-[#777D77]">
                    No app needed · Direct table ordering
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
