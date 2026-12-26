import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface LandingNavbarProps {
  onLogin: () => void;
  onGetStarted: () => void;
}

const NAV_LINKS = [
  { label: 'Product', href: '#product' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
];

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  onLogin,
  onGetStarted,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAnchorClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E3DFD4] py-3'
          : 'bg-[#F8F6F0]/95 backdrop-blur-sm border-b border-transparent py-4'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-6">
        {/* Left: Brand Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B7657] rounded-lg"
          aria-label="Tableline home"
        >
          <BrandMark />
        </a>

        {/* Center: Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-8"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleAnchorClick(link.href);
              }}
              className="text-[14px] font-medium text-[#3C443E] hover:text-[#173D32] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-5">
          <button
            type="button"
            onClick={onLogin}
            className="text-[14px] font-medium text-[#202722] hover:text-[#173D32] transition-colors"
          >
            Login
          </button>
          <button
            type="button"
            onClick={onGetStarted}
            className="group inline-flex items-center gap-1.5 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] text-[14px] font-medium px-4 py-2.5 rounded-lg transition-colors duration-200"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 -mr-2 text-[#202722] hover:text-[#173D32] rounded-lg transition-colors"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#E3DFD4] px-5 pt-3 pb-5 animate-fade-in">
          <nav className="flex flex-col divide-y divide-[#F1EDE3]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchorClick(link.href);
                }}
                className="py-3 text-[15px] font-medium text-[#202722] hover:text-[#173D32]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 pt-4 border-t border-[#E3DFD4] flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLogin();
              }}
              className="w-full py-2.5 text-[14px] font-medium text-[#202722] border border-[#D4CCBB] rounded-lg hover:bg-[#F8F6F0] transition-colors"
            >
              Login to Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onGetStarted();
              }}
              className="w-full py-2.5 text-[14px] font-medium text-[#F8F6F0] bg-[#173D32] rounded-lg hover:bg-[#102A22] transition-colors"
            >
              Get Started Free
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
