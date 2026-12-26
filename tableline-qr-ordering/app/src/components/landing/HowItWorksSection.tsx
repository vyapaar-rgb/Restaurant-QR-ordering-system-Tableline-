import React, { useEffect, useState } from 'react';
import { Check, QrCode, ShoppingBag, BellRing } from 'lucide-react';
import { generateQrDataUrl, buildTableOrderUrl } from '../../utils/qr';
import { Product, RestaurantTable } from '../../types';

interface HowItWorksSectionProps {
  sampleProduct?: Product;
  sampleTable?: RestaurantTable;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  sampleProduct,
  sampleTable,
}) => {
  const [qrUrl, setQrUrl] = useState('');
  const [selectedPortion, setSelectedPortion] = useState<'Full' | 'Half'>('Full');

  useEffect(() => {
    const tNum = sampleTable?.tableNumber || '01';
    const token = sampleTable?.securityToken || 'MM-SEC-T01-9182';
    const url = buildTableOrderUrl(tNum, token);
    generateQrDataUrl(url, {
      width: 180,
      margin: 1,
      color: { dark: '#173D32', light: '#FFFFFF' },
    }).then(setQrUrl);
  }, [sampleTable]);

  const dishName = sampleProduct?.name || 'Classic Steamed Veg Momos';
  const fullPrice = sampleProduct?.price ?? 99;
  const halfPrice = sampleProduct?.halfPrice ?? 59;

  return (
    <section
      id="how-it-works"
      className="bg-[#F1EDE3] py-20 sm:py-24 border-b border-[#E3DFD4] scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
          <div className="max-w-[540px]">
            <div className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#3B7657] mb-3">
              How It Works
            </div>
            <h2 className="font-display font-semibold text-[32px] sm:text-[42px] leading-[1.1] tracking-[-0.03em] text-[#173D32]">
              From table scan to kitchen ticket in three simple steps.
            </h2>
          </div>
          <p className="text-[14.5px] text-[#3C443E] max-w-[340px]">
            Built so guests know what to do instinctively — no instructions or
            staff walkthrough required.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10 relative">
          {/* Thin horizontal rule connecting step headers on desktop */}
          <div
            className="hidden lg:block absolute top-[22px] left-12 right-12 h-px bg-[#D4CCBB]"
            aria-hidden="true"
          />

          {/* Step 01 */}
          <div className="relative flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <span className="relative z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#173D32] text-[#F8F6F0] font-display font-semibold text-[14px] tabular-nums">
                01
              </span>
              <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#777D77]">
                Step 01
              </span>
            </div>

            <div className="bg-white border border-[#E3DFD4] rounded-2xl p-6 mb-5 min-h-[210px] flex items-center justify-center">
              <div className="border border-[#E3DFD4] rounded-xl p-4 bg-[#FDFCF9] flex items-center gap-4 w-full max-w-[270px]">
                <div className="w-20 h-20 rounded-lg border border-[#E3DFD4] bg-white p-1.5 shrink-0 flex items-center justify-center">
                  {qrUrl ? (
                    <img
                      src={qrUrl}
                      alt="Sample QR code for Table 01"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <QrCode className="w-10 h-10 text-[#173D32]" />
                  )}
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#3B7657]">
                    Table 01
                  </div>
                  <div className="font-display font-semibold text-[15px] text-[#202722] mt-0.5">
                    Scan to view menu
                  </div>
                  <div className="text-[12px] text-[#777D77] mt-1">
                    Works with any phone camera
                  </div>
                </div>
              </div>
            </div>

            <h3 className="font-display font-semibold text-[20px] text-[#173D32]">
              Scan the QR Code
            </h3>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-[#3C443E]">
              Guests point their camera at the table card. The menu opens
              instantly in the browser with their exact table already detected.
            </p>
          </div>

          {/* Step 02 */}
          <div className="relative flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <span className="relative z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#173D32] text-[#F8F6F0] font-display font-semibold text-[14px] tabular-nums">
                02
              </span>
              <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#777D77]">
                Step 02
              </span>
            </div>

            <div className="bg-white border border-[#E3DFD4] rounded-2xl p-6 mb-5 min-h-[210px] flex items-center justify-center">
              <div className="w-full max-w-[280px] space-y-3">
                <div className="flex items-center gap-3">
                  {sampleProduct?.image ? (
                    <img
                      src={sampleProduct.image}
                      alt={dishName}
                      className="w-12 h-12 rounded-lg object-cover shrink-0 bg-[#F1EDE3]"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-[#EAF1EC] flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-5 h-5 text-[#173D32]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-[14px] text-[#202722] truncate">
                      {dishName}
                    </div>
                    <div className="text-[12px] text-[#777D77]">
                      Choose portion &amp; spice
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(['Full', 'Half'] as const).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedPortion(size)}
                      className={`py-2 px-3 rounded-lg border text-[12.5px] font-medium flex items-center justify-between transition-colors ${
                        selectedPortion === size
                          ? 'bg-[#EAF1EC] border-[#3B7657] text-[#173D32]'
                          : 'bg-[#FDFCF9] border-[#E3DFD4] text-[#777D77] hover:text-[#202722]'
                      }`}
                    >
                      <span>{size}</span>
                      <span className="tabular-nums font-semibold">
                        ₹{size === 'Full' ? fullPrice : halfPrice}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="w-full py-2 rounded-lg bg-[#173D32] text-center text-[12.5px] font-medium text-[#F8F6F0]">
                  Place Order · ₹{selectedPortion === 'Full' ? fullPrice : halfPrice}
                </div>
              </div>
            </div>

            <h3 className="font-display font-semibold text-[20px] text-[#173D32]">
              Explore the Menu and Place Your Order
            </h3>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-[#3C443E]">
              Browse categories, customize half or full plates, add extra dips
              or notes, and place the order directly — or add more rounds later.
            </p>
          </div>

          {/* Step 03 */}
          <div className="relative flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <span className="relative z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#173D32] text-[#F8F6F0] font-display font-semibold text-[14px] tabular-nums">
                03
              </span>
              <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#777D77]">
                Step 03
              </span>
            </div>

            <div className="bg-white border border-[#E3DFD4] rounded-2xl p-6 mb-5 min-h-[210px] flex items-center justify-center">
              <div className="w-full max-w-[280px] space-y-3">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#173D32]">
                    <BellRing className="w-3.5 h-3.5 text-[#3B7657]" />
                    Ticket received
                  </span>
                  <span className="text-[#777D77] tabular-nums">Table 01</span>
                </div>
                <div className="space-y-2">
                  {[
                    { label: 'Order Received', done: true },
                    { label: 'Accepted by Kitchen', done: true },
                    { label: 'Preparing Fresh', done: false, active: true },
                    { label: 'Ready to Serve', done: false },
                  ].map((st) => (
                    <div key={st.label} className="flex items-center gap-2.5 text-[12.5px]">
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                          st.done
                            ? 'bg-[#3B7657] text-white'
                            : st.active
                            ? 'border-2 border-[#3B7657] bg-[#EAF1EC]'
                            : 'border border-[#D4CCBB] bg-white'
                        }`}
                      >
                        {st.done && <Check className="w-2.5 h-2.5" />}
                      </span>
                      <span
                        className={
                          st.done || st.active
                            ? 'font-medium text-[#202722]'
                            : 'text-[#777D77]'
                        }
                      >
                        {st.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <h3 className="font-display font-semibold text-[20px] text-[#173D32]">
              Restaurant Receives the Order
            </h3>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-[#3C443E]">
              The order chimes on the kitchen screen and updates the admin floor
              plan simultaneously, while guests track status from their table.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
