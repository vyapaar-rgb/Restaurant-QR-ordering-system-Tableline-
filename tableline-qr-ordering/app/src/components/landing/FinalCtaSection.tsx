import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';

interface FinalCtaSectionProps {
  whatsapp: string;
  onGetStarted: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  whatsapp,
  onGetStarted,
}) => {
  const cleanWa = whatsapp.replace(/\D/g, '').slice(-10) || '7838956429';

  return (
    <>
      {/* Concise About band */}
      <section
        id="about"
        className="bg-[#F8F6F0] py-16 sm:py-20 scroll-mt-20"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-t border-[#D4CCBB] pt-12">
            <div className="lg:col-span-4">
              <div className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#3B7657]">
                About Tableline
              </div>
              <h2 className="font-display font-semibold text-[26px] text-[#173D32] mt-2 leading-tight">
                Practical software for everyday dining rooms.
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-4 text-[15px] leading-[1.7] text-[#3C443E] max-w-[680px]">
              <p>
                Tableline was crafted for independent restaurants, cafes, and
                fast-casual kitchens that want smoother table ordering without
                forcing guests to download an app or crowding counters with
                expensive hardware.
              </p>
              <p>
                Every screen — from the guest menu to the kitchen display and
                billing counter — stays fast, legible, and calm during peak
                hours. Want to preview a custom setup for your outlet? Reach out
                directly on WhatsApp at{' '}
                <a
                  href={`https://wa.me/91${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#173D32] underline underline-offset-4 decoration-[#3B7657]"
                >
                  +91 {cleanWa}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section in Deep Forest Green */}
      <section className="bg-[#173D32] text-[#F8F6F0] py-20 sm:py-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="max-w-[720px] mx-auto text-center space-y-6">
            <h2 className="font-display font-semibold text-[36px] sm:text-[48px] leading-[1.08] tracking-[-0.03em] text-white">
              Make Every Table a Better Experience.
            </h2>
            <p className="text-[16px] sm:text-[18px] leading-[1.6] text-[#D4E3D9] max-w-[540px] mx-auto">
              Bring your restaurant menu and ordering experience into a simpler
              digital world.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onGetStarted}
                className="group inline-flex items-center gap-2 bg-[#F8F6F0] hover:bg-white text-[#173D32] text-[15px] font-semibold px-7 py-3.5 rounded-lg transition-colors"
              >
                <span>Get Started Today</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <a
                href={`https://wa.me/91${cleanWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white/25 hover:border-white/50 text-[#F8F6F0] text-[15px] font-medium px-6 py-3.5 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#A9C7B4]" />
                <span>WhatsApp: {cleanWa}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
