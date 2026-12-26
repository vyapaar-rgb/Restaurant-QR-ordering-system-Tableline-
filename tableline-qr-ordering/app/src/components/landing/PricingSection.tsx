import React from 'react';
import { Check, ArrowRight } from 'lucide-react';

interface PricingSectionProps {
  whatsapp: string;
  onGetStarted: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  whatsapp,
  onGetStarted,
}) => {
  const cleanWa = whatsapp.replace(/\D/g, '').slice(-10) || '7838956429';

  const plans = [
    {
      name: 'Starter',
      price: 'Free',
      cadence: 'Interactive demo',
      description: 'Try the full QR ordering flow for a small cafe or counter setup.',
      features: [
        'Digital QR menu & categories',
        'Half / full portion & spice options',
        'Cart with discount coupon support',
        'Table session tracking',
      ],
      cta: 'Try Live Demo',
      highlighted: false,
      action: onGetStarted,
      href: undefined as string | undefined,
    },
    {
      name: 'Restaurant',
      price: '₹999',
      cadence: 'per month (sample plan)',
      description: 'Complete in-store ordering, kitchen screen, and billing for dine-in outlets.',
      features: [
        'Unique secured QR codes for every table',
        'Kitchen Display System with audio alerts',
        'Combined multi-round table billing',
        'Dynamic UPI QR & printable receipts',
        'Menu & live stock management',
      ],
      cta: 'Get Started Today',
      highlighted: true,
      action: onGetStarted,
      href: undefined as string | undefined,
    },
    {
      name: 'Custom Setup',
      price: 'Let’s talk',
      cadence: 'tailored to your outlet',
      description: 'Custom branding, menu onboarding, and multi-outlet setup assistance.',
      features: [
        'Your logo, domain, and color palette',
        'Full menu & photography upload support',
        'Custom table stand QR print layouts',
        'Direct WhatsApp onboarding support',
      ],
      cta: 'Contact on WhatsApp',
      highlighted: false,
      action: undefined,
      href: `https://wa.me/91${cleanWa}?text=${encodeURIComponent('Hi, I am interested in a custom Restaurant QR Ordering System setup.')}`,
    },
  ];

  return (
    <section
      id="pricing"
      className="bg-white py-20 sm:py-24 border-b border-[#E3DFD4] scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="max-w-[580px] mb-14">
          <div className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#3B7657] mb-3">
            Pricing
          </div>
          <h2 className="font-display font-semibold text-[32px] sm:text-[42px] leading-[1.1] tracking-[-0.03em] text-[#173D32]">
            Simple, straightforward plans built around your dining room.
          </h2>
          <p className="mt-3 text-[14.5px] text-[#777D77]">
            Explore the demo freely before choosing a setup for your restaurant.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 border border-[#E3DFD4] rounded-2xl overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-[#E3DFD4]">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`p-7 sm:p-8 flex flex-col justify-between ${
                plan.highlighted ? 'bg-[#F8F6F0]' : 'bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-semibold text-[18px] text-[#173D32]">
                    {plan.name}
                  </h3>
                  {plan.highlighted && (
                    <span className="text-[11px] font-semibold text-[#173D32] bg-[#D4E3D9] px-2.5 py-0.5 rounded-md">
                      Recommended
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-display font-semibold text-[36px] tracking-[-0.03em] text-[#202722] tabular-nums">
                    {plan.price}
                  </span>
                  <span className="text-[13px] text-[#777D77]">{plan.cadence}</span>
                </div>

                <p className="mt-3 text-[14px] leading-[1.55] text-[#3C443E]">
                  {plan.description}
                </p>

                <div className="mt-6 pt-6 border-t border-[#E3DFD4] space-y-3">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-start gap-2.5 text-[13.5px] text-[#202722]">
                      <Check className="w-4 h-4 text-[#3B7657] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                {plan.href ? (
                  <a
                    href={plan.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-[#173D32] text-[#173D32] hover:bg-[#173D32] hover:text-[#F8F6F0] text-[14px] font-medium transition-colors"
                  >
                    <span>{plan.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={plan.action}
                    className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-[14px] font-medium transition-colors ${
                      plan.highlighted
                        ? 'bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0]'
                        : 'border border-[#CFCAC0] bg-white hover:bg-[#F8F6F0] text-[#173D32]'
                    }`}
                  >
                    <span>{plan.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
