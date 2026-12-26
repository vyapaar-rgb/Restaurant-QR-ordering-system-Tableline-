import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { RestaurantTable } from '../../types';
import { LandingNavbar } from './LandingNavbar';
import { HeroSection } from './HeroSection';
import { TrustSection } from './TrustSection';
import { FeaturesSection } from './FeaturesSection';
import { HowItWorksSection } from './HowItWorksSection';
import { ProductShowcaseSection } from './ProductShowcaseSection';
import { BenefitsSection } from './BenefitsSection';
import { PricingSection } from './PricingSection';
import { FinalCtaSection } from './FinalCtaSection';
import { LandingFooter } from './LandingFooter';

export const LandingPage: React.FC = () => {
  const { setCurrentView, products, categories, settings, switchTable } = useApp();
  const [tables, setTables] = useState<RestaurantTable[]>([]);

  useEffect(() => {
    api
      .getTables()
      .then((list) => setTables(list || []))
      .catch(() => {});
  }, []);

  const brandName = settings?.brandName || 'Demo Momos';
  const whatsapp = settings?.whatsapp || '7838956429';

  const handleOpenCustomer = async () => {
    const first = tables.find((t) => t.tableNumber === '01') || tables[0];
    if (first) {
      await switchTable(first.tableNumber, first.securityToken);
    }
    setCurrentView('customer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenKds = () => {
    setCurrentView('kds');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    setCurrentView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExplore = () => {
    const el = document.querySelector('#product');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#202722] flex flex-col">
      <LandingNavbar onLogin={handleOpenAdmin} onGetStarted={handleOpenCustomer} />

      <main className="flex-1">
        <HeroSection
          products={products}
          brandName={brandName}
          onExplore={handleExplore}
          onGetStarted={handleOpenCustomer}
          onOpenKds={handleOpenKds}
        />

        <TrustSection />

        <FeaturesSection
          products={products}
          tables={tables}
          onOpenCustomer={handleOpenCustomer}
          onOpenKds={handleOpenKds}
          onOpenAdmin={handleOpenAdmin}
        />

        <HowItWorksSection
          sampleProduct={products[0]}
          sampleTable={tables[0]}
        />

        <ProductShowcaseSection
          brandName={brandName}
          products={products}
          categories={categories}
          tables={tables}
          onOpenCustomer={handleOpenCustomer}
          onOpenKds={handleOpenKds}
          onOpenAdmin={handleOpenAdmin}
        />

        <BenefitsSection />

        <PricingSection whatsapp={whatsapp} onGetStarted={handleOpenCustomer} />

        <FinalCtaSection whatsapp={whatsapp} onGetStarted={handleOpenCustomer} />
      </main>

      <LandingFooter
        whatsapp={whatsapp}
        onOpenCustomer={handleOpenCustomer}
        onOpenKds={handleOpenKds}
        onOpenAdmin={handleOpenAdmin}
      />
    </div>
  );
};
