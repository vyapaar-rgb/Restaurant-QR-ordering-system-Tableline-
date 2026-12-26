import React, { useState } from 'react';
import { X, MessageCircle } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface LandingFooterProps {
  whatsapp: string;
  onOpenCustomer: () => void;
  onOpenKds: () => void;
  onOpenAdmin: () => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  whatsapp,
  onOpenCustomer,
  onOpenKds,
  onOpenAdmin,
}) => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const cleanWa = whatsapp.replace(/\D/g, '').slice(-10) || '7838956429';

  const scrollTo = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <footer className="bg-white border-t border-[#E3DFD4]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <BrandMark />
              <p className="text-[14px] leading-[1.6] text-[#777D77] max-w-[300px]">
                Modern QR-based in-store ordering, kitchen coordination, and
                table billing built for restaurants that care about clarity and
                guest experience.
              </p>
            </div>

            {/* Product */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#202722]">
                Product
              </h3>
              <ul className="space-y-2.5 text-[14px] text-[#777D77]">
                <li>
                  <button
                    type="button"
                    onClick={onOpenCustomer}
                    className="hover:text-[#173D32] transition-colors"
                  >
                    Customer QR Menu
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenKds}
                    className="hover:text-[#173D32] transition-colors"
                  >
                    Kitchen Display
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="hover:text-[#173D32] transition-colors"
                  >
                    Admin Dashboard
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#product')}
                    className="hover:text-[#173D32] transition-colors"
                  >
                    QR Studio
                  </button>
                </li>
              </ul>
            </div>

            {/* Platform */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#202722]">
                Explore
              </h3>
              <ul className="space-y-2.5 text-[14px] text-[#777D77]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#features')}
                    className="hover:text-[#173D32] transition-colors"
                  >
                    Features
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#how-it-works')}
                    className="hover:text-[#173D32] transition-colors"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#pricing')}
                    className="hover:text-[#173D32] transition-colors"
                  >
                    Pricing
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#about')}
                    className="hover:text-[#173D32] transition-colors"
                  >
                    About
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact (WhatsApp only — no physical address) */}
            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#202722]">
                Contact
              </h3>
              <p className="text-[14px] text-[#777D77]">
                Questions about setting up QR ordering for your restaurant?
              </p>
              <a
                href={`https://wa.me/91${cleanWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#173D32] hover:text-[#3B7657] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#3B7657]" />
                <span>WhatsApp: +91 {cleanWa}</span>
              </a>
            </div>
          </div>

          {/* Bottom Legal Row */}
          <div className="mt-12 pt-6 border-t border-[#E3DFD4] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#777D77]">
            <div>© {new Date().getFullYear()} Tableline. All rights reserved.</div>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-[#173D32] transition-colors"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-[#173D32] transition-colors"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Simple Legal Dialog */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-[#102A22]/55 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-white border border-[#E3DFD4] rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-card space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E3DFD4]">
              <h3 className="font-display font-semibold text-[18px] text-[#173D32]">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-lg text-[#777D77] hover:text-[#202722] hover:bg-[#F8F6F0]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {legalModal === 'privacy' ? (
              <div className="text-[14px] leading-[1.65] text-[#3C443E] space-y-3">
                <p>
                  This interactive demo stores sample table sessions, orders,
                  and menu updates solely inside your configured store (local
                  JSON server or browser localStorage in standalone mode).
                </p>
                <p>
                  Guest name and mobile number during dine-in checkout are
                  strictly optional. No payment card data is stored on this
                  platform.
                </p>
                <p className="text-[13px] text-[#777D77]">
                  Contact WhatsApp: +91 {cleanWa}
                </p>
              </div>
            ) : (
              <div className="text-[14px] leading-[1.65] text-[#3C443E] space-y-3">
                <p>
                  Tableline is provided as a demonstration of QR code based
                  in-store restaurant ordering, kitchen display workflows, and
                  table billing.
                </p>
                <p>
                  Online UPI payments displayed in the cashier screen are for
                  demonstration and should only be marked paid after verifying
                  confirmed payment receipt in your merchant app.
                </p>
                <p className="text-[13px] text-[#777D77]">
                  Contact WhatsApp: +91 {cleanWa}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
