import React from 'react';
import { ArrowRight, Plus, Check, QrCode, Clock } from 'lucide-react';
import { Product } from '../../types';

interface HeroSectionProps {
  products: Product[];
  brandName: string;
  onExplore: () => void;
  onGetStarted: () => void;
  onOpenKds: () => void;
}

const FALLBACK_HERO_PHOTO =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85';

export const HeroSection: React.FC<HeroSectionProps> = ({
  products,
  brandName,
  onExplore,
  onGetStarted,
  onOpenKds,
}) => {
  const featured = products.slice(0, 3);

  return (
    <section
      id="top"
      className="bg-[#F8F6F0] pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] uppercase text-[#3B7657]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3B7657]" />
              <span>Restaurant QR Ordering Platform</span>
            </div>

            <h1 className="font-display font-semibold text-[38px] sm:text-[50px] lg:text-[56px] leading-[1.05] tracking-[-0.035em] text-[#173D32]">
              Great Dining Starts With a Simpler Ordering Experience.
            </h1>

            <p className="text-[16px] sm:text-[18px] leading-[1.6] text-[#3C443E] max-w-[520px]">
              Give your guests the freedom to explore your menu, order from
              their table, and enjoy a seamless dining experience — all through
              a simple QR code.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExplore}
                className="group inline-flex items-center gap-2 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] text-[15px] font-medium px-6 py-3.5 rounded-lg transition-colors duration-200"
              >
                <span>Explore the Platform</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 bg-white hover:bg-[#F1EDE3] text-[#173D32] border border-[#CFCAC0] text-[15px] font-medium px-6 py-3.5 rounded-lg transition-colors duration-200"
              >
                <span>Get Started Free</span>
              </button>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-[13px] text-[#777D77]">
              <span>No app downloads. No complicated setup. Just better dining.</span>
            </div>

            {/* Discreet direct jump to kitchen screen */}
            <div className="pt-4 border-t border-[#E3DFD4] flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#3C443E]">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center gap-1.5 hover:text-[#173D32] font-medium transition-colors"
              >
                <QrCode className="w-3.5 h-3.5 text-[#3B7657]" />
                <span>Try live Table 01 menu</span>
              </button>
              <button
                type="button"
                onClick={onOpenKds}
                className="inline-flex items-center gap-1.5 hover:text-[#173D32] font-medium transition-colors"
              >
                <Clock className="w-3.5 h-3.5 text-[#3B7657]" />
                <span>Preview kitchen display</span>
              </button>
            </div>
          </div>

          {/* Right Art-Directed Product Visual */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl overflow-hidden border border-[#DFDBD0] bg-[#173D32] shadow-card aspect-[4/4.2] sm:aspect-[5/4.7]">
              <img
                src={FALLBACK_HERO_PHOTO}
                alt="Warm restaurant dining table setting"
                className="w-full h-full object-cover object-center"
              />
              {/* Subtle tonal vignette at bottom for legibility of overlaid product frame */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(23,61,50,0.06) 0%, rgba(23,61,50,0.22) 58%, rgba(16,42,34,0.68) 100%)',
                }}
              />

              {/* Subtle table label in top right corner */}
              <div className="absolute top-4 right-4 bg-white/95 text-[#202722] border border-[#E3DFD4] px-3 py-1.5 rounded-lg text-[12px] font-medium flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3B7657]" />
                <span>Table 01 · Dine-in session</span>
              </div>

              {/* Layered realistic mobile menu frame */}
              <div className="absolute left-4 sm:left-6 bottom-4 sm:bottom-6 w-[238px] sm:w-[272px] bg-white rounded-[22px] border border-[#202722]/15 shadow-device overflow-hidden">
                {/* Phone header bar */}
                <div className="px-3.5 pt-3 pb-2.5 bg-[#173D32] text-[#F8F6F0] flex items-center justify-between">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.06em] text-[#A9C7B4] font-medium">
                      Table 01
                    </div>
                    <div className="text-[14px] font-display font-semibold leading-tight">
                      {brandName}
                    </div>
                  </div>
                  <div className="text-[11px] bg-white/15 px-2 py-0.5 rounded font-medium">
                    Verified QR
                  </div>
                </div>

                {/* Menu items list from actual store */}
                <div className="p-2.5 space-y-2 bg-[#F8F6F0]">
                  {featured.length > 0 ? (
                    featured.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white rounded-xl p-2 border border-[#E3DFD4] flex items-center gap-2.5"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-11 h-11 rounded-lg object-cover shrink-0 bg-[#F1EDE3]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <span
                              className={`w-2.5 h-2.5 border flex items-center justify-center rounded-[2px] shrink-0 ${
                                item.isVeg ? 'border-[#2D6A4F]' : 'border-[#A44234]'
                              }`}
                            >
                              <span
                                className={`w-1 h-1 rounded-full ${
                                  item.isVeg ? 'bg-[#2D6A4F]' : 'bg-[#A44234]'
                                }`}
                              />
                            </span>
                            <span className="text-[11.5px] font-semibold text-[#202722] truncate">
                              {item.name}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center justify-between">
                            <span className="text-[11.5px] font-semibold text-[#173D32] tabular-nums">
                              ₹{item.price}
                            </span>
                            <span className="w-5 h-5 rounded-md bg-[#EAF1EC] text-[#173D32] flex items-center justify-center">
                              <Plus className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-[11px] text-[#777D77] py-4 text-center">
                      Loading live menu...
                    </div>
                  )}
                </div>

                {/* Compact cart footer */}
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="w-full px-3.5 py-2.5 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] text-[12px] font-medium flex items-center justify-between transition-colors"
                >
                  <span>Open full menu</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Compact kitchen confirmation strip (bottom-right on desktop/tablet) */}
              <div className="hidden sm:block absolute right-5 bottom-6 w-[198px] bg-white border border-[#E3DFD4] rounded-xl p-3 shadow-soft">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#3B7657]">
                  <span className="inline-flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    Order received
                  </span>
                  <span className="text-[#777D77] font-medium tabular-nums">R1</span>
                </div>
                <div className="mt-1.5 text-[12.5px] font-semibold text-[#202722]">
                  Sent straight to kitchen
                </div>
                <div className="mt-2 h-1.5 w-full bg-[#EAF1EC] rounded-full overflow-hidden">
                  <div className="h-full w-2/3 bg-[#3B7657] rounded-full" />
                </div>
                <div className="mt-1.5 text-[11px] text-[#777D77]">
                  Live status on guest phone
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
