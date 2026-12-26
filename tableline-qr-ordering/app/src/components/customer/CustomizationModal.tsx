import React, { useState, useEffect } from 'react';
import { Product, ProductAddon, OrderCustomization, PortionType, SpiceLevel } from '../../types';
import { X, Plus, Minus, Check } from 'lucide-react';

interface CustomizationModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, customization: OrderCustomization) => void;
}

const DEFAULT_CHUTNEY_ADDONS: ProductAddon[] = [
  { id: 'chutney-garlic', name: 'Extra Fiery Garlic Chutney', price: 15 },
  { id: 'dip-mayo', name: 'Creamy Spiced Mayo Dip', price: 20 },
  { id: 'chutney-mint', name: 'Fresh Mint Coriander Chutney', price: 15 },
  { id: 'dip-jhol', name: 'Himalayan Sesame Jhol Soup Dip', price: 25 },
];

const DEFAULT_TOPPING_ADDONS: ProductAddon[] = [
  { id: 'top-cheese', name: 'Melted Mozzarella Cheese Layer', price: 30 },
  { id: 'top-peri', name: 'Crispy Peri-Peri Dust & Flakes', price: 15 },
  { id: 'top-onion', name: 'Caramelized Crispy Fried Onions', price: 15 },
];

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  const [portion, setPortion] = useState<PortionType>('Full');
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('Medium');
  const [selectedAddons, setSelectedAddons] = useState<ProductAddon[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    setPortion('Full');
    setSpiceLevel('Medium');
    setSelectedAddons([]);
    setSpecialInstructions('');
    setQuantity(1);
  }, [product]);

  if (!isOpen || !product) return null;

  const basePrice = portion === 'Half' && product.halfPrice ? product.halfPrice : product.price;
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = basePrice + addonsTotal;
  const grandTotal = unitPrice * quantity;

  const toggleAddon = (addon: ProductAddon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const handleConfirm = () => {
    onAddToCart(product, quantity, {
      portion,
      portionPriceAddon: 0,
      spiceLevel,
      addons: selectedAddons,
      specialInstructions: specialInstructions.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#102A22]/55 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[90vh] flex flex-col shadow-card overflow-hidden animate-slide-up border border-[#E3DFD4]">
        <div className="p-4 border-b border-[#E3DFD4] flex items-center justify-between bg-[#F8F6F0]">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={product.image}
              alt={product.name}
              className="w-12 h-12 rounded-lg object-cover border border-[#E3DFD4] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-3.5 h-3.5 border flex items-center justify-center p-0.5 rounded-[2px] shrink-0 ${
                    product.isVeg ? 'border-[#2D6A4F]' : 'border-[#A44234]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      product.isVeg ? 'bg-[#2D6A4F]' : 'bg-[#A44234]'
                    }`}
                  />
                </span>
                <h3 className="font-display font-semibold text-[#173D32] text-[15px] leading-tight truncate">
                  {product.name}
                </h3>
              </div>
              <p className="text-[12px] text-[#777D77]">
                Customize your preparation &amp; portion
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-[#F1EDE3] text-[#777D77] hover:text-[#202722] flex items-center justify-center transition-colors"
            aria-label="Close customization dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {product.hasHalfPortion && product.halfPrice && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#202722]">
                  Portion size
                </label>
                <span className="text-[11px] font-medium text-[#3B7657] bg-[#EAF1EC] px-2 py-0.5 rounded">
                  Required
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPortion('Full')}
                  className={`p-3 rounded-xl border text-left transition-colors flex items-center justify-between ${
                    portion === 'Full'
                      ? 'border-[#173D32] bg-[#EAF1EC]'
                      : 'border-[#E3DFD4] bg-[#FDFCF9] hover:bg-[#F8F6F0]'
                  }`}
                >
                  <div>
                    <span className="font-semibold text-[13.5px] text-[#202722] block">
                      Full Plate
                    </span>
                    <span className="text-[11.5px] text-[#777D77]">
                      {product.pieces || '8 Pieces'}
                    </span>
                  </div>
                  <span className="font-semibold text-[14px] text-[#173D32] tabular-nums">
                    ₹{product.price}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPortion('Half')}
                  className={`p-3 rounded-xl border text-left transition-colors flex items-center justify-between ${
                    portion === 'Half'
                      ? 'border-[#173D32] bg-[#EAF1EC]'
                      : 'border-[#E3DFD4] bg-[#FDFCF9] hover:bg-[#F8F6F0]'
                  }`}
                >
                  <div>
                    <span className="font-semibold text-[13.5px] text-[#202722] block">
                      Half Plate
                    </span>
                    <span className="text-[11.5px] text-[#777D77]">4 Pieces</span>
                  </div>
                  <span className="font-semibold text-[14px] text-[#173D32] tabular-nums">
                    ₹{product.halfPrice}
                  </span>
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#202722] block">
              Spice level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Mild', 'Medium', 'Extra Spicy 🔥'] as SpiceLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpiceLevel(lvl)}
                  className={`py-2.5 px-2 rounded-lg border text-center text-[12.5px] font-medium transition-colors ${
                    spiceLevel === lvl
                      ? 'border-[#173D32] bg-[#EAF1EC] text-[#173D32]'
                      : 'border-[#E3DFD4] bg-[#FDFCF9] text-[#3C443E] hover:bg-[#F8F6F0]'
                  }`}
                >
                  {lvl.replace(' 🔥', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#202722] block">
              Extra chutneys &amp; dips
            </label>
            <div className="space-y-1.5">
              {DEFAULT_CHUTNEY_ADDONS.map((addon) => {
                const isSelected = selectedAddons.some((a) => a.id === addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon)}
                    className={`w-full p-2.5 rounded-lg border text-left text-[13px] transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'border-[#3B7657] bg-[#EAF1EC] font-medium text-[#173D32]'
                        : 'border-[#E3DFD4] bg-white hover:bg-[#F8F6F0] text-[#3C443E]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#173D32] border-[#173D32] text-white'
                            : 'border-[#C8CDC8] bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </span>
                      <span>{addon.name}</span>
                    </span>
                    <span className="font-semibold text-[#202722] tabular-nums">
                      +₹{addon.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#202722] block">
              Extra toppings
            </label>
            <div className="space-y-1.5">
              {DEFAULT_TOPPING_ADDONS.map((addon) => {
                const isSelected = selectedAddons.some((a) => a.id === addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon)}
                    className={`w-full p-2.5 rounded-lg border text-left text-[13px] transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'border-[#3B7657] bg-[#EAF1EC] font-medium text-[#173D32]'
                        : 'border-[#E3DFD4] bg-white hover:bg-[#F8F6F0] text-[#3C443E]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#173D32] border-[#173D32] text-white'
                            : 'border-[#C8CDC8] bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </span>
                      <span>{addon.name}</span>
                    </span>
                    <span className="font-semibold text-[#202722] tabular-nums">
                      +₹{addon.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#202722] block">
              Special kitchen instructions
            </label>
            <input
              type="text"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g. Extra steamed, no raw onion, less salt..."
              maxLength={120}
              className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#D4CCBB] focus:outline-none focus:ring-2 focus:ring-[#3B7657]/25 focus:border-[#3B7657]"
            />
          </div>
        </div>

        <div className="p-4 bg-[#F8F6F0] border-t border-[#E3DFD4] flex items-center justify-between gap-3">
          <div className="flex items-center border border-[#D4CCBB] bg-white rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="px-3 py-2 text-[#3C443E] hover:bg-[#F8F6F0] disabled:opacity-40"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-3 py-2 font-semibold text-sm text-[#202722] min-w-[36px] text-center tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="px-3 py-2 text-[#3C443E] hover:bg-[#F8F6F0]"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] py-2.5 px-4 rounded-lg font-medium text-sm flex items-center justify-between transition-colors"
          >
            <span>Add to Order</span>
            <span className="font-semibold tabular-nums">₹{grandTotal}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
