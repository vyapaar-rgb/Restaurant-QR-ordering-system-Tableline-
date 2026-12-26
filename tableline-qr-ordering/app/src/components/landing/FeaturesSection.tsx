import React, { useState } from 'react';
import {
  QrCode,
  Smartphone,
  Zap,
  ChefHat,
  ArrowRight,
  Check,
  Utensils,
  LayoutDashboard,
  SlidersHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import { Product, RestaurantTable } from '../../types';

interface FeaturesSectionProps {
  products: Product[];
  tables: RestaurantTable[];
  onOpenCustomer: () => void;
  onOpenKds: () => void;
  onOpenAdmin: () => void;
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  products,
  tables,
  onOpenCustomer,
  onOpenKds,
  onOpenAdmin,
}) => {
  const sampleProducts = products.slice(0, 4);
  const sampleTables = tables.slice(0, 6);
  const [previewAvailability, setPreviewAvailability] = useState<Record<string, boolean>>({});

  const isItemLive = (p: Product) => {
    if (previewAvailability[p.id] !== undefined) return previewAvailability[p.id];
    return p.isAvailable;
  };

  return (
    <section id="features" className="scroll-mt-20">
      {/* Intro + Row A: QR Code Digital Menu (Cream canvas, asymmetric 7/5 split) */}
      <div className="bg-[#F8F6F0] py-20 sm:py-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="max-w-[640px] mb-14 sm:mb-16">
            <div className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#3B7657] mb-3">
              Platform Features
            </div>
            <h2 className="font-display font-semibold text-[32px] sm:text-[42px] leading-[1.1] tracking-[-0.03em] text-[#173D32]">
              Every tool a modern dining room needs, without the clutter.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Visual: Real digital menu browser snippet */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-[#E3DFD4] rounded-2xl overflow-hidden shadow-soft">
                <div className="px-5 py-3.5 border-b border-[#E3DFD4] flex items-center justify-between bg-[#FDFCF9]">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#173D32]">
                    <QrCode className="w-4 h-4 text-[#3B7657]" />
                    <span>Digital Menu · Table 01</span>
                  </div>
                  <span className="text-[11px] font-medium text-[#3B7657] bg-[#EAF1EC] px-2.5 py-0.5 rounded-md">
                    Mobile-ready
                  </span>
                </div>
                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {sampleProducts.slice(0, 2).map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-[#E3DFD4] overflow-hidden bg-[#F8F6F0] flex flex-col"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F1EDE3]">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-between bg-white">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1">
                            <span
                              className={`w-3 h-3 border flex items-center justify-center rounded-[2px] ${
                                p.isVeg ? 'border-[#2D6A4F]' : 'border-[#A44234]'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  p.isVeg ? 'bg-[#2D6A4F]' : 'bg-[#A44234]'
                                }`}
                              />
                            </span>
                            <span className="text-[11px] text-[#777D77] font-medium">
                              {p.prepTime || '10-12 mins'}
                            </span>
                          </div>
                          <div className="font-display font-semibold text-[15px] text-[#202722] leading-snug">
                            {p.name}
                          </div>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-[#F1EDE3] flex items-center justify-between">
                          <div className="tabular-nums">
                            <span className="font-semibold text-[15px] text-[#173D32]">
                              ₹{p.price}
                            </span>
                            {p.hasHalfPortion && p.halfPrice && (
                              <span className="text-[11px] text-[#777D77] ml-1.5">
                                Half ₹{p.halfPrice}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-semibold text-[#173D32] border border-[#173D32]/25 px-2.5 py-1 rounded-md">
                            Customize
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Editorial Copy covering 3 guest-facing features */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h3 className="font-display font-semibold text-[26px] leading-[1.2] text-[#173D32]">
                  QR Code Digital Menu
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.65] text-[#3C443E]">
                  Give guests an inviting, photo-rich menu right in their phone
                  browser. Categories, dietary indicators, portions, spice
                  levels, and add-ons stay crisp and effortless to browse.
                </p>
              </div>

              <div className="divide-y divide-[#E3DFD4] border-y border-[#E3DFD4]">
                <div className="py-4 flex items-start gap-3.5">
                  <Smartphone className="w-[18px] h-[18px] text-[#3B7657] shrink-0 mt-0.5" strokeWidth={1.7} />
                  <div>
                    <div className="font-semibold text-[14.5px] text-[#202722]">
                      Mobile-Friendly Experience
                    </div>
                    <p className="text-[13.5px] text-[#777D77] mt-0.5">
                      Designed for one-handed ordering on any smartphone — zero app download required.
                    </p>
                  </div>
                </div>
                <div className="py-4 flex items-start gap-3.5">
                  <Zap className="w-[18px] h-[18px] text-[#3B7657] shrink-0 mt-0.5" strokeWidth={1.7} />
                  <div>
                    <div className="font-semibold text-[14.5px] text-[#202722]">
                      Faster Customer Ordering
                    </div>
                    <p className="text-[13.5px] text-[#777D77] mt-0.5">
                      Guests customize portions, add extra dips, and submit orders in seconds without waiting.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenCustomer}
                className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#173D32] hover:text-[#3B7657] transition-colors"
              >
                <span>Open live guest menu</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Row B: Real-Time Order Management (Deep Forest Green anchor band!) */}
      <div className="bg-[#173D32] text-[#F8F6F0] py-20 sm:py-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1 space-y-6">
              <div className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] uppercase text-[#A9C7B4]">
                <ChefHat className="w-4 h-4" />
                <span>Kitchen Display System</span>
              </div>
              <h3 className="font-display font-semibold text-[28px] sm:text-[34px] leading-[1.15] tracking-[-0.025em] text-white">
                Real-Time Order Management
              </h3>
              <p className="text-[15px] leading-[1.65] text-[#D4E3D9]">
                Every submitted table order arrives instantly on a high-contrast
                kitchen display with an audio chime, clear portion details,
                spice preference, and special notes. Staff advance tickets with
                a single tap — keeping guests updated live.
              </p>

              <div className="space-y-2.5 pt-1 text-[14px] text-[#EAF1EC]">
                {[
                  'Distinct stages: New, Accepted, Preparing, Ready, Served',
                  'Elapsed timer cues highlight tickets waiting longer',
                  'Table assistance calls appear right alongside kitchen tickets',
                ].map((line) => (
                  <div key={line} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-md bg-[#3B7657] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-white" />
                    </span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onOpenKds}
                className="group inline-flex items-center gap-2 bg-[#F8F6F0] hover:bg-white text-[#173D32] text-[14px] font-semibold px-5 py-3 rounded-lg transition-colors"
              >
                <span>Open Kitchen Display</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>

            {/* Ticket board preview */}
            <div className="lg:col-span-7 order-1 lg:order-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#102A22] border border-[#2E5F46] rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.08em] text-[#D49A47] font-semibold">
                        New Order
                      </div>
                      <div className="font-display font-semibold text-[22px] text-white tabular-nums">
                        Table 04
                      </div>
                    </div>
                    <span className="text-[11px] font-medium bg-[#D49A47]/20 text-[#F4CA8C] px-2.5 py-1 rounded-md tabular-nums">
                      Round 1 · 1m
                    </span>
                  </div>
                  <div className="space-y-2.5 text-[13.5px] border-t border-white/10 pt-3.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#F8F6F0]">
                        <strong className="text-[#A9C7B4] mr-1.5 tabular-nums">2×</strong>
                        Steamed Veg Momos
                      </span>
                      <span className="text-[11px] text-[#A9C7B4] shrink-0">Full</span>
                    </div>
                    <div className="text-[12px] text-[#A9C7B4] pl-6">
                      Extra Spicy · Garlic Chutney
                    </div>
                    <div className="flex justify-between gap-2 pt-1">
                      <span className="text-[#F8F6F0]">
                        <strong className="text-[#A9C7B4] mr-1.5 tabular-nums">1×</strong>
                        Lemon Mint Mojito
                      </span>
                      <span className="text-[11px] text-[#A9C7B4] shrink-0">350 ml</span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <div className="w-full py-2.5 rounded-lg bg-[#3B7657] text-center text-[13px] font-semibold text-white">
                      Accept Ticket
                    </div>
                  </div>
                </div>

                <div className="bg-[#102A22] border border-white/10 rounded-xl p-5 space-y-4 sm:mt-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.08em] text-[#7DA98F] font-semibold">
                        Preparing
                      </div>
                      <div className="font-display font-semibold text-[22px] text-white tabular-nums">
                        Table 01
                      </div>
                    </div>
                    <span className="text-[11px] font-medium bg-[#3B7657]/25 text-[#A9C7B4] px-2.5 py-1 rounded-md tabular-nums">
                      Round 2 · 4m
                    </span>
                  </div>
                  <div className="space-y-2.5 text-[13.5px] border-t border-white/10 pt-3.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#F8F6F0]">
                        <strong className="text-[#A9C7B4] mr-1.5 tabular-nums">1×</strong>
                        Kurkure Paneer Momos
                      </span>
                      <span className="text-[11px] text-[#A9C7B4] shrink-0">Half</span>
                    </div>
                    <div className="text-[12px] text-[#F4CA8C] bg-[#D49A47]/15 border border-[#D49A47]/25 px-2.5 py-1.5 rounded-md">
                      Note: Extra crispy, less salt
                    </div>
                  </div>
                  <div className="pt-2">
                    <div className="w-full py-2.5 rounded-lg bg-white/10 border border-white/15 text-center text-[13px] font-semibold text-[#F8F6F0]">
                      Mark Ready for Serving
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row C: Asymmetric Bento Pairing on Pure White */}
      <div className="bg-white py-20 sm:py-24 border-b border-[#E3DFD4]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left tall panel: Table-Based Ordering */}
            <div className="lg:col-span-5 bg-[#F8F6F0] border border-[#E3DFD4] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-lg bg-white border border-[#E3DFD4] text-[#173D32] flex items-center justify-center mb-5">
                  <Utensils className="w-[18px] h-[18px]" strokeWidth={1.7} />
                </div>
                <h3 className="font-display font-semibold text-[24px] leading-[1.2] text-[#173D32]">
                  Table-Based Ordering
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#3C443E]">
                  Every table carries its own verified QR code token so orders
                  stay accurately tied to the right table — supporting multiple
                  ordering rounds consolidated into one clean bill.
                </p>
              </div>

              {/* Clean session timeline */}
              <div className="mt-8 bg-white border border-[#E3DFD4] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-semibold text-[#202722]">Table 02 · Active Session</span>
                  <span className="text-[#3B7657] font-medium">Token verified</span>
                </div>
                <div className="space-y-2.5 pt-2 border-t border-[#F1EDE3] text-[13px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#3C443E]">Round 1 · 2× Steamed Momos</span>
                    <span className="font-medium text-[#202722] tabular-nums">₹198</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#3C443E]">Round 2 · 1× Hakka Noodles</span>
                    <span className="font-medium text-[#202722] tabular-nums">₹119</span>
                  </div>
                  <div className="flex items-center justify-between pt-2.5 border-t border-[#E3DFD4] font-semibold text-[#173D32]">
                    <span>Combined table bill</span>
                    <span className="tabular-nums">₹317 + GST</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right stacked panels: Restaurant Dashboard + Menu Management */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Restaurant Dashboard */}
              <div className="bg-[#FDFCF9] border border-[#E3DFD4] rounded-2xl p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF1EC] text-[#173D32] flex items-center justify-center">
                    <LayoutDashboard className="w-[18px] h-[18px]" strokeWidth={1.7} />
                  </div>
                  <h3 className="font-display font-semibold text-[22px] leading-[1.2] text-[#173D32]">
                    Restaurant Dashboard
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[#3C443E]">
                    Monitor active tables, settle combined bills via Cash or
                    dynamic UPI QR, print receipts, and download table QR cards.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#173D32] hover:text-[#3B7657] transition-colors"
                  >
                    <span>Preview admin panel</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="md:col-span-7 grid grid-cols-3 gap-2.5">
                  {sampleTables.map((t) => {
                    const occupied = t.status === 'occupied' || (t.status as string) === 'active';
                    return (
                      <div
                        key={t.id}
                        className={`rounded-lg border p-3 ${
                          occupied
                            ? 'bg-[#EAF1EC] border-[#A9C7B4]'
                            : 'bg-white border-[#E3DFD4]'
                        }`}
                      >
                        <div className="text-[13px] font-semibold text-[#202722] tabular-nums">
                          {t.label}
                        </div>
                        <div
                          className={`mt-1 text-[11px] font-medium capitalize ${
                            occupied ? 'text-[#173D32]' : 'text-[#777D77]'
                          }`}
                        >
                          {t.status}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Menu Management with interactive live toggle */}
              <div className="bg-[#FDFCF9] border border-[#E3DFD4] rounded-2xl p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-[#EAF1EC] text-[#173D32] flex items-center justify-center">
                    <SlidersHorizontal className="w-[18px] h-[18px]" strokeWidth={1.7} />
                  </div>
                  <h3 className="font-display font-semibold text-[22px] leading-[1.2] text-[#173D32]">
                    Menu Management
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[#3C443E]">
                    Add dishes, adjust half or full plate pricing, and mark
                    items unavailable the second they sell out. Try toggling a
                    dish beside you.
                  </p>
                </div>

                <div className="md:col-span-7 bg-white border border-[#E3DFD4] rounded-xl divide-y divide-[#F1EDE3]">
                  {sampleProducts.slice(0, 3).map((p) => {
                    const live = isItemLive(p);
                    return (
                      <div
                        key={p.id}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#202722] truncate">
                            {p.name}
                          </div>
                          <div className="text-[12px] text-[#777D77] tabular-nums">
                            ₹{p.price}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewAvailability((prev) => ({
                              ...prev,
                              [p.id]: !live,
                            }))
                          }
                          className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium px-2.5 py-1 rounded-md border transition-colors shrink-0 ${
                            live
                              ? 'bg-[#EAF1EC] text-[#173D32] border-[#A9C7B4]'
                              : 'bg-[#F8F6F0] text-[#777D77] border-[#E3DFD4]'
                          }`}
                          aria-label={`Toggle availability preview for ${p.name}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              live ? 'bg-[#3B7657]' : 'bg-[#949A94]'
                            }`}
                          />
                          {live ? 'Available' : 'Sold out'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Row D: Simplified Restaurant Workflow architectural strip */}
          <div className="bg-[#F8F6F0] border border-[#E3DFD4] rounded-2xl p-7 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-[440px]">
              <div className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#3B7657] mb-1.5">
                End-to-End Flow
              </div>
              <h3 className="font-display font-semibold text-[22px] text-[#173D32]">
                Simplified Restaurant Workflow
              </h3>
              <p className="text-[14px] text-[#3C443E] mt-1.5 leading-[1.6]">
                One shared flow connects the guest table, kitchen team, and
                billing counter — reducing handwritten tickets and missed notes.
              </p>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 text-[13px] font-medium text-[#202722]">
              {['Guest Table', 'Kitchen Screen', 'Table Billing'].map((stage, i) => (
                <React.Fragment key={stage}>
                  <div className="bg-white border border-[#E3DFD4] rounded-lg px-4 py-2.5 flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-semibold text-[#3B7657] tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{stage}</span>
                  </div>
                  {i < 2 && (
                    <ArrowRight className="w-4 h-4 text-[#949A94] hidden sm:block shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
