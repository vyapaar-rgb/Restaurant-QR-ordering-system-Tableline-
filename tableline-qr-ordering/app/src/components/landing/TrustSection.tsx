import React from 'react';
import { Clock, Smile, Layers, Smartphone } from 'lucide-react';

const PILLARS = [
  {
    icon: Clock,
    title: 'Faster Ordering',
    description: 'Guests browse and place orders the moment they sit down — no waiting for menus or staff.',
  },
  {
    icon: Smile,
    title: 'Better Guest Experience',
    description: 'Clear photos, portion options, and live order updates keep every table informed.',
  },
  {
    icon: Layers,
    title: 'Simplified Restaurant Operations',
    description: 'Table orders flow cleanly into the kitchen display and combined billing desk.',
  },
  {
    icon: Smartphone,
    title: 'Digital Menu Experience',
    description: 'Update prices, specials, and stock availability instantly without reprinting.',
  },
];

export const TrustSection: React.FC = () => {
  return (
    <section className="bg-white border-y border-[#E3DFD4]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E3DFD4]">
          {PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`py-8 sm:py-9 ${
                  idx === 0
                    ? 'lg:pr-8'
                    : idx === PILLARS.length - 1
                    ? 'lg:pl-8'
                    : 'lg:px-8'
                } ${idx % 2 === 1 ? 'sm:pl-8' : 'sm:pr-8'} ${
                  idx >= 2 ? 'sm:border-t lg:border-t-0 border-[#E3DFD4]' : ''
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-[#EAF1EC] text-[#173D32] flex items-center justify-center mb-4">
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.7} />
                </div>
                <h2 className="font-display font-semibold text-[16px] text-[#202722] tracking-[-0.015em]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-[14px] leading-[1.55] text-[#777D77]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
