import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { CustomerTopBar } from './CustomerTopBar';
import { TableSecurityBanner } from './TableSecurityBanner';
import { CustomerHero } from './CustomerHero';
import { CategoryPills } from './CategoryPills';
import { ProductCard } from './ProductCard';
import { CustomerCartDrawer } from './CustomerCartDrawer';
import { LiveOrderTrackerModal } from './LiveOrderTrackerModal';
import { WaiterCallModal } from './WaiterCallModal';
import { ShoppingBag, Search, MessageCircle } from 'lucide-react';

export const CustomerView: React.FC = () => {
  const {
    products,
    categories,
    selectedCategory,
    searchQuery,
    isVegOnly,
    cart,
    cartGrandTotal,
    setIsCartDrawerOpen,
    settings,
  } = useApp();

  const totalCartCount = cart.reduce((s, it) => s + it.quantity, 0);
  const cleanWa = (settings?.whatsapp || '7838956429').replace(/\D/g, '').slice(-10);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory && selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (isVegOnly) {
      list = list.filter((p) => p.isVeg);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    return list;
  }, [products, selectedCategory, isVegOnly, searchQuery]);

  const isAllView = selectedCategory === 'all' && !searchQuery.trim();

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#202722] flex flex-col pb-24">
      <CustomerTopBar />
      <TableSecurityBanner />
      <CustomerHero />
      <CategoryPills />

      <main className="max-w-4xl mx-auto px-4 py-8 w-full flex-1">
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-white border border-[#E3DFD4] flex items-center justify-center mx-auto mb-3 text-[#777D77]">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-[#202722] text-base">
              No dishes found
            </h3>
            <p className="text-xs text-[#777D77] max-w-xs mx-auto">
              We couldn't find matches for "{searchQuery}". Try searching for Steamed Momos, Kurkure, or Noodles.
            </p>
          </div>
        ) : isAllView ? (
          <div className="space-y-10">
            {categories.map((cat) => {
              const catProducts = filteredProducts.filter((p) => p.category === cat.id);
              if (catProducts.length === 0) return null;

              return (
                <section key={cat.id} id={cat.id} className="space-y-3.5">
                  <div className="border-b border-[#E3DFD4] pb-2.5 flex items-baseline justify-between gap-4">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-[#173D32] tracking-[-0.02em]">
                        {cat.name}
                      </h2>
                      {cat.description && (
                        <p className="text-xs text-[#777D77] line-clamp-1 mt-0.5">
                          {cat.description}
                        </p>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[#777D77] shrink-0 tabular-nums">
                      {catProducts.length} {catProducts.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {catProducts.map((prod) => (
                      <ProductCard key={prod.id} product={prod} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs text-[#777D77] font-medium">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'dish' : 'dishes'}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-4xl mx-auto px-4 pt-6 pb-4 w-full text-center border-t border-[#E3DFD4] text-xs text-[#777D77] space-y-1.5">
        <div className="font-display font-semibold text-[#173D32]">
          {settings?.brandName || 'Demo Momos'}
          <span className="text-[10px] font-semibold bg-[#EAF1EC] text-[#173D32] px-1.5 py-0.5 rounded uppercase ml-2">
            Demo
          </span>
        </div>
        <p className="text-[11.5px]">Smart QR Code In-Store Table Ordering System</p>
        <div>
          <a
            href={`https://wa.me/91${cleanWa}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#173D32] hover:text-[#3B7657] underline underline-offset-4"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp: +91 {cleanWa}
          </a>
        </div>
      </footer>

      {totalCartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(true)}
            className="w-full bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] px-4 py-3.5 rounded-xl shadow-device flex items-center justify-between transition-colors font-medium text-sm"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 text-[#A9C7B4]" />
              <span>
                {totalCartCount} {totalCartCount === 1 ? 'item' : 'items'} in cart
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-semibold tabular-nums">₹{cartGrandTotal}</span>
              <span className="text-xs bg-[#F8F6F0] text-[#173D32] px-2.5 py-1 rounded-md font-semibold">
                View Cart
              </span>
            </div>
          </button>
        </div>
      )}

      <CustomerCartDrawer />
      <LiveOrderTrackerModal />
      <WaiterCallModal />
    </div>
  );
};
