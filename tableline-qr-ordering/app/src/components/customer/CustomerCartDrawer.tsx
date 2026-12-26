import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Tag,
  Utensils,
  Send,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';

export const CustomerCartDrawer: React.FC = () => {
  const {
    tableNumber,
    cart,
    updateCartQuantity,
    removeFromCart,
    appliedCoupon,
    couponDiscount,
    applyCouponCode,
    removeCouponCode,
    cartSubtotal,
    cartTax,
    cartGrandTotal,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    placeOrder,
    activeTableSession,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [kitchenNotes, setKitchenNotes] = useState('');
  const [customerName, setCustomerName] = useState(activeTableSession?.customerName || '');
  const [customerPhone, setCustomerPhone] = useState(activeTableSession?.customerPhone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isCartDrawerOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const ok = await applyCouponCode(couponInput.trim().toUpperCase());
    if (ok) setCouponInput('');
  };

  const handlePlaceOrder = async () => {
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await placeOrder(kitchenNotes, customerName, customerPhone);
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not place order. Please check with staff.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#102A22]/55 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full sm:max-w-md h-full flex flex-col shadow-card overflow-hidden animate-slide-left border-l border-[#E3DFD4]">
        <div className="p-4 border-b border-[#E3DFD4] flex items-center justify-between bg-[#F8F6F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#173D32] text-[#F8F6F0] flex items-center justify-center">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-semibold text-[#173D32] text-[15px] leading-tight">
                Your Table Cart
              </h2>
              <span className="text-[11.5px] text-[#3B7657] font-medium">
                Dine-in · Table {tableNumber}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(false)}
            className="w-8 h-8 rounded-lg hover:bg-[#F1EDE3] text-[#777D77] hover:text-[#202722] flex items-center justify-center transition-colors"
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#F8F6F0] border border-[#E3DFD4] flex items-center justify-center text-[#777D77] mb-3">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-[#202722] text-base mb-1">
              Your cart is empty
            </h3>
            <p className="text-xs text-[#777D77] max-w-xs mb-5 leading-relaxed">
              Explore our menu and add dishes to send your order directly to the kitchen.
            </p>
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(false)}
              className="bg-[#173D32] text-[#F8F6F0] text-xs font-medium px-4 py-2.5 rounded-lg hover:bg-[#102A22] transition-colors"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="space-y-2.5">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-[#FDFCF9] border border-[#E3DFD4] rounded-xl p-3 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-3 h-3 border flex items-center justify-center p-0.5 rounded-[2px] shrink-0 ${
                            item.product.isVeg ? 'border-[#2D6A4F]' : 'border-[#A44234]'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.product.isVeg ? 'bg-[#2D6A4F]' : 'bg-[#A44234]'
                            }`}
                          />
                        </span>
                        <h4 className="font-semibold text-[13.5px] text-[#202722] leading-tight truncate">
                          {item.product.name}
                        </h4>
                      </div>

                      <div className="text-[11.5px] text-[#777D77] mt-1 space-y-0.5">
                        <div className="font-medium text-[#3C443E]">
                          {item.customization.portion} · {item.customization.spiceLevel.replace(' 🔥', '')}
                        </div>
                        {item.customization.addons.length > 0 && (
                          <div className="text-[#3B7657]">
                            + {item.customization.addons.map((a) => `${a.name} (₹${a.price})`).join(', ')}
                          </div>
                        )}
                        {item.customization.specialInstructions && (
                          <div className="italic text-[#777D77]">
                            Note: "{item.customization.specialInstructions}"
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-[#949A94] hover:text-[#A44234] transition-colors p-1"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F1EDE3]">
                    <span className="text-[13.5px] font-semibold text-[#173D32] tabular-nums">
                      ₹{item.totalPrice}
                    </span>

                    <div className="flex items-center border border-[#D4CCBB] bg-white rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, -1)}
                        className="px-2 py-1 text-[#3C443E] hover:bg-[#F8F6F0]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 py-1 text-xs font-semibold text-[#202722] min-w-[26px] text-center tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, 1)}
                        className="px-2 py-1 text-[#3C443E] hover:bg-[#F8F6F0]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#F8F6F0] p-3 rounded-xl border border-[#E3DFD4] space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#3C443E] block">
                Order instructions
              </label>
              <textarea
                value={kitchenNotes}
                onChange={(e) => setKitchenNotes(e.target.value)}
                placeholder="e.g. Serve beverages first, extra tissues..."
                rows={2}
                maxLength={140}
                className="w-full p-2 text-[12.5px] rounded-lg border border-[#D4CCBB] focus:outline-none focus:ring-2 focus:ring-[#3B7657]/25 focus:border-[#3B7657] bg-white"
              />
            </div>

            <div className="bg-[#F8F6F0] p-3 rounded-xl border border-[#E3DFD4] space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#3C443E] block">
                Guest details <span className="font-normal text-[#777D77]">(optional)</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-2.5 py-2 text-[12.5px] rounded-lg border border-[#D4CCBB] focus:outline-none focus:ring-2 focus:ring-[#3B7657]/25 bg-white"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Mobile number"
                  className="w-full px-2.5 py-2 text-[12.5px] rounded-lg border border-[#D4CCBB] focus:outline-none focus:ring-2 focus:ring-[#3B7657]/25 bg-white"
                />
              </div>
            </div>

            <div className="bg-[#EAF1EC] p-3 rounded-xl border border-[#D4E3D9] space-y-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#173D32]">
                <Tag className="w-3.5 h-3.5 text-[#3B7657]" />
                <span>Discount coupon</span>
              </div>

              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-[#A9C7B4] text-xs">
                  <div className="flex items-center gap-1.5 text-[#173D32] font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#3B7657]" />
                    <span>
                      {appliedCoupon.code} applied (-₹{couponDiscount})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCouponCode}
                    className="text-[#777D77] hover:text-[#A44234] font-medium"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="DEMO10 / FEAST50"
                    className="flex-1 px-2.5 py-1.5 text-xs uppercase font-medium rounded-lg border border-[#C8CDC8] bg-white focus:outline-none focus:ring-2 focus:ring-[#3B7657]/25"
                  />
                  <button
                    type="submit"
                    className="bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] text-xs font-medium px-3.5 py-1.5 rounded-lg transition-colors"
                  >
                    Apply
                  </button>
                </form>
              )}
            </div>

            <div className="bg-[#F8F6F0] p-3.5 rounded-xl border border-[#E3DFD4] text-[12.5px] space-y-1.5">
              <div className="flex justify-between text-[#3C443E]">
                <span>Subtotal</span>
                <span className="font-medium text-[#202722] tabular-nums">₹{cartSubtotal}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#3B7657] font-medium">
                  <span>Discount</span>
                  <span className="tabular-nums">-₹{couponDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#3C443E]">
                <span>GST (5%)</span>
                <span className="font-medium text-[#202722] tabular-nums">₹{cartTax}</span>
              </div>
              <div className="flex justify-between text-[14.5px] font-semibold text-[#173D32] pt-2 border-t border-[#E3DFD4]">
                <span>Total amount</span>
                <span className="tabular-nums">₹{cartGrandTotal}</span>
              </div>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-[#FDF2F0] border border-[#E0B8B2] text-[#A44234] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        )}

        {cart.length > 0 && (
          <div className="p-4 bg-[#F8F6F0] border-t border-[#E3DFD4]">
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              className="w-full bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] py-3 px-4 rounded-lg font-medium text-sm flex items-center justify-between transition-colors disabled:opacity-50"
            >
              <span className="flex items-center gap-2">
                <Send className="w-4 h-4 text-[#A9C7B4]" />
                <span>{isSubmitting ? 'Sending to kitchen...' : 'Place Order'}</span>
              </span>
              <span className="font-semibold tabular-nums">₹{cartGrandTotal}</span>
            </button>
            <p className="text-[11px] text-center text-[#777D77] mt-2">
              Orders go straight to the kitchen display for Table {tableNumber}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
