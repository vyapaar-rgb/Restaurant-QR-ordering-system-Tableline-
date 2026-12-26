import React from 'react';

const BENEFITS = [
  {
    number: '01',
    title: 'Better customer experience',
    description:
      'Guests explore dishes at their own pace with clear photos, portion pricing, and live preparation updates right on their table.',
  },
  {
    number: '02',
    title: 'Reduced ordering friction',
    description:
      'No waving down staff just to place a repeat drink order or ask for extra chutney. Everything is a couple of taps away.',
  },
  {
    number: '03',
    title: 'Digital menu convenience',
    description:
      'Change prices, add seasonal combos, or pause sold-out dishes immediately without ever reprinting paper menus.',
  },
  {
    number: '04',
    title: 'Faster communication between guests and restaurant staff',
    description:
      'Orders and assistance requests arrive clearly formatted on the kitchen screen with exact table numbers and dietary notes.',
  },
  {
    number: '05',
    title: 'Modern restaurant operations',
    description:
      'Keep multi-round dining tabs consolidated automatically, settle bills smoothly with Cash or UPI QR, and export order logs anytime.',
  },
];

const HOSPITALITY_PHOTO =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80';

export const BenefitsSection: React.FC = () => {
  return (
    <section className="bg-[#F8F6F0] py-20 sm:py-24 border-b border-[#E3DFD4]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Sticky Editorial Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div>
              <div className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#3B7657] mb-3">
                Why Restaurants Choose It
              </div>
              <h2 className="font-display font-semibold text-[32px] sm:text-[40px] leading-[1.1] tracking-[-0.03em] text-[#173D32]">
                Built for the pace of real service.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.65] text-[#3C443E]">
                Hospitality works best when technology stays quiet in the
                background. Removing repetitive order-taking lets your team
                focus on food quality and warm service.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#E3DFD4] aspect-[16/10] bg-[#F1EDE3]">
              <img
                src={HOSPITALITY_PHOTO}
                alt="Restaurant dining interior"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Hairline-Ruled Benefits List */}
          <div className="lg:col-span-7 border-t border-[#D4CCBB] divide-y divide-[#D4CCBB]">
            {BENEFITS.map((b) => (
              <div
                key={b.number}
                className="py-7 sm:py-8 grid grid-cols-12 gap-4 items-baseline"
              >
                <div className="col-span-2 sm:col-span-1 font-display text-[13px] font-semibold text-[#3B7657] tabular-nums">
                  {b.number}
                </div>
                <div className="col-span-10 sm:col-span-11 space-y-2">
                  <h3 className="font-display font-semibold text-[21px] sm:text-[23px] text-[#173D32] tracking-[-0.02em]">
                    {b.title}
                  </h3>
                  <p className="text-[15px] leading-[1.65] text-[#3C443E] max-w-[560px]">
                    {b.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
