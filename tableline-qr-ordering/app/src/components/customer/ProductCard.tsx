import React, { useState } from 'react';
import { Product, OrderCustomization } from '../../types';
import { useApp } from '../../context/AppContext';
import { Plus, Flame, Clock } from 'lucide-react';
import { CustomizationModal } from './CustomizationModal';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useApp();
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

  const handleAddClick = () => {
    if (product.isAvailable) {
      setIsCustomizeOpen(true);
    }
  };

  const handleConfirmCustomization = (
    prod: Product,
    qty: number,
    customization: OrderCustomization
  ) => {
    addToCart(prod, qty, customization);
  };

  const cleanSpice = (product.spiceLevel || '').replace(/🔥/g, '').trim();

  return (
    <>
      <div
        className={`bg-white rounded-xl border border-[#E3DFD4] hover:border-[#C8CDC8] p-3.5 sm:p-4 transition-colors flex gap-3.5 relative ${
          !product.isAvailable ? 'opacity-60 grayscale-[35%]' : ''
        }`}
      >
        <div className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
              <span
                className={`w-3.5 h-3.5 border flex items-center justify-center p-0.5 rounded-[2px] shrink-0 ${
                  product.isVeg ? 'border-[#2D6A4F]' : 'border-[#A44234]'
                }`}
                aria-label={product.isVeg ? 'Vegetarian' : 'Non-vegetarian'}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    product.isVeg ? 'bg-[#2D6A4F]' : 'bg-[#A44234]'
                  }`}
                />
              </span>

              {product.tag && (
                <span className="text-[10px] font-semibold uppercase tracking-[0.04em] bg-[#EAF1EC] text-[#173D32] px-1.5 py-0.5 rounded">
                  {product.tag}
                </span>
              )}

              {cleanSpice && (
                <span className="text-[10.5px] font-medium text-[#777D77] bg-[#F8F6F0] px-1.5 py-0.5 rounded inline-flex items-center gap-0.5">
                  <Flame className="w-2.5 h-2.5 text-[#B57B2E]" />
                  {cleanSpice}
                </span>
              )}
            </div>

            <h3 className="font-display font-semibold text-[#202722] text-[15px] leading-snug line-clamp-1">
              {product.name}
            </h3>
            <p className="text-[12.5px] text-[#777D77] line-clamp-2 mt-1 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="mt-3 flex items-baseline gap-2 flex-wrap">
            <span className="text-[16px] font-display font-semibold text-[#173D32] tabular-nums">
              ₹{product.price}
            </span>
            {product.hasHalfPortion && product.halfPrice && (
              <span className="text-[11.5px] text-[#777D77] tabular-nums">
                Half ₹{product.halfPrice}
              </span>
            )}
            {product.pieces && (
              <span className="text-[11px] text-[#949A94]">· {product.pieces}</span>
            )}
          </div>
        </div>

        <div className="w-24 sm:w-[108px] flex flex-col items-center justify-between shrink-0">
          <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-[#F1EDE3] border border-[#E3DFD4]">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover"
            />
            {product.prepTime && (
              <div className="absolute bottom-1 left-1 bg-[#102A22]/80 text-[#F8F6F0] text-[9.5px] font-medium px-1.5 py-0.5 rounded inline-flex items-center gap-1">
                <Clock className="w-2.5 h-2.5 text-[#A9C7B4]" />
                {product.prepTime}
              </div>
            )}
          </div>

          <div className="w-full mt-2">
            {product.isAvailable ? (
              <button
                type="button"
                onClick={handleAddClick}
                className="w-full bg-[#EAF1EC] hover:bg-[#173D32] text-[#173D32] hover:text-[#F8F6F0] border border-[#A9C7B4] hover:border-[#173D32] font-semibold text-[12px] py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1"
              >
                <span>Add</span>
                <Plus className="w-3.5 h-3.5" />
              </button>
            ) : (
              <div className="w-full text-center text-[11px] font-medium text-[#777D77] bg-[#F1EDE3] py-1.5 rounded-lg border border-[#E3DFD4] cursor-not-allowed">
                Sold out
              </div>
            )}
          </div>
        </div>
      </div>

      <CustomizationModal
        product={product}
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        onAddToCart={handleConfirmCustomization}
      />
    </>
  );
};
