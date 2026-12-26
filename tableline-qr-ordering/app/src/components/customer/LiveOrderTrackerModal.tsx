import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Clock,
  CheckCircle2,
  ChefHat,
  Utensils,
  ReceiptText,
  PlusCircle,
  BellRing,
} from 'lucide-react';
import { OrderStatus } from '../../types';

const STATUS_STEPS: { key: OrderStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'NEW ORDER', label: 'Received', icon: Clock },
  { key: 'ACCEPTED', label: 'Accepted', icon: CheckCircle2 },
  { key: 'PREPARING', label: 'Preparing', icon: ChefHat },
  { key: 'READY', label: 'Ready', icon: BellRing },
  { key: 'SERVED', label: 'Served', icon: Utensils },
];

function getStepIndex(status: OrderStatus): number {
  switch (status) {
    case 'NEW ORDER':
      return 0;
    case 'ACCEPTED':
      return 1;
    case 'PREPARING':
      return 2;
    case 'READY':
      return 3;
    case 'SERVED':
      return 4;
    default:
      return 0;
  }
}

export const LiveOrderTrackerModal: React.FC = () => {
  const {
    tableNumber,
    isTrackingOpen,
    setIsTrackingOpen,
    sessionOrders,
    sessionBill,
    setIsWaiterModalOpen,
  } = useApp();

  if (!isTrackingOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#102A22]/55 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[92vh] flex flex-col shadow-card overflow-hidden animate-slide-up border border-[#E3DFD4]">
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#173D32] text-[#F8F6F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Utensils className="w-4 h-4 text-[#A9C7B4]" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-[15px] leading-tight">
                Table {tableNumber} Dining Session
              </h3>
              <p className="text-[11.5px] text-[#D4E3D9]">
                Live order status &amp; combined running bill
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsTrackingOpen(false)}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-[#F8F6F0] flex items-center justify-center transition-colors"
            aria-label="Close order tracker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {sessionOrders.length === 0 ? (
            <div className="text-center py-8 text-[#777D77]">
              <Utensils className="w-10 h-10 text-[#C8CDC8] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#202722]">No active orders yet</p>
              <p className="text-xs text-[#777D77] mt-1">
                Add dishes to your cart and place your first round.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#3C443E]">
                    Orders ({sessionOrders.length} {sessionOrders.length === 1 ? 'round' : 'rounds'})
                  </h4>
                  <span className="text-[11px] font-medium text-[#3B7657] bg-[#EAF1EC] px-2 py-0.5 rounded">
                    Live updates
                  </span>
                </div>

                {sessionOrders.map((ord, idx) => {
                  const currentStepIdx = getStepIndex(ord.status);
                  const isCancelled = ord.status === 'CANCELLED';

                  return (
                    <div
                      key={ord.id}
                      className="bg-[#FDFCF9] border border-[#E3DFD4] rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[13px] font-semibold text-[#202722] block">
                            Round {ord.roundNumber || idx + 1} · #{ord.id}
                          </span>
                          <span className="text-[11px] text-[#777D77]">
                            {new Date(ord.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${
                            ord.status === 'READY'
                              ? 'bg-[#3B7657] text-white'
                              : ord.status === 'PREPARING'
                              ? 'bg-[#F7EEDB] text-[#8C5B1B]'
                              : ord.status === 'SERVED'
                              ? 'bg-[#F1EDE3] text-[#3C443E]'
                              : isCancelled
                              ? 'bg-[#FDF2F0] text-[#A44234]'
                              : 'bg-[#EAF1EC] text-[#173D32]'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>

                      {!isCancelled && (
                        <div className="pt-2 pb-1">
                          <div className="flex items-center justify-between relative">
                            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#E3DFD4]" />
                            <div
                              className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#3B7657] transition-all duration-500"
                              style={{
                                width: `${(currentStepIdx / (STATUS_STEPS.length - 1)) * 100}%`,
                              }}
                            />
                            {STATUS_STEPS.map((step, sIdx) => {
                              const isCompleted = sIdx <= currentStepIdx;
                              const isCurrent = sIdx === currentStepIdx;
                              const StepIcon = step.icon;
                              return (
                                <div key={step.key} className="relative z-10">
                                  <div
                                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                      isCurrent
                                        ? 'bg-[#173D32] text-[#F8F6F0] ring-4 ring-[#EAF1EC]'
                                        : isCompleted
                                        ? 'bg-[#3B7657] text-white'
                                        : 'bg-white border border-[#C8CDC8] text-[#949A94]'
                                    }`}
                                  >
                                    <StepIcon className="w-3 h-3" />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex justify-between text-[10px] font-medium text-[#777D77] mt-2">
                            <span>Received</span>
                            <span>Accepted</span>
                            <span>Preparing</span>
                            <span>Ready</span>
                            <span>Served</span>
                          </div>
                        </div>
                      )}

                      <div className="bg-white p-2.5 rounded-lg border border-[#E3DFD4] space-y-1.5 text-[12.5px]">
                        {ord.items.map((it, iIdx) => (
                          <div key={iIdx} className="flex justify-between items-center text-[#3C443E]">
                            <span>
                              <strong className="text-[#202722] tabular-nums">{it.quantity}×</strong>{' '}
                              {it.name}{' '}
                              <span className="text-[11px] text-[#777D77]">
                                ({it.customization?.portion || 'Full'})
                              </span>
                            </span>
                            <span className="font-semibold text-[#202722] tabular-nums">
                              ₹{it.totalPrice}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {sessionBill && (
                <div className="bg-[#F8F6F0] border border-[#D4CCBB] rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#173D32]">
                    <ReceiptText className="w-4 h-4 text-[#3B7657]" />
                    <span>Combined table bill</span>
                  </div>

                  <div className="space-y-1.5 text-[12.5px]">
                    <div className="flex justify-between text-[#3C443E]">
                      <span>Total items</span>
                      <span className="font-medium text-[#202722] tabular-nums">
                        {sessionBill.items.reduce((s, it) => s + it.quantity, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#3C443E]">
                      <span>Subtotal</span>
                      <span className="font-medium text-[#202722] tabular-nums">
                        ₹{sessionBill.subtotal}
                      </span>
                    </div>
                    {sessionBill.discount > 0 && (
                      <div className="flex justify-between text-[#3B7657] font-medium">
                        <span>Discount</span>
                        <span className="tabular-nums">-₹{sessionBill.discount}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#3C443E]">
                      <span>GST (5%)</span>
                      <span className="font-medium text-[#202722] tabular-nums">
                        ₹{sessionBill.tax}
                      </span>
                    </div>
                    <div className="flex justify-between text-[15px] font-semibold text-[#173D32] pt-2 border-t border-[#E3DFD4]">
                      <span>Grand total</span>
                      <span className="tabular-nums">₹{sessionBill.grandTotal}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="p-4 bg-[#F8F6F0] border-t border-[#E3DFD4] flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsTrackingOpen(false)}
            className="flex-1 bg-[#173D32] hover:bg-[#102A22] text-[#F8F6F0] py-2.5 px-4 rounded-lg font-medium text-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add More Items</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsTrackingOpen(false);
              setIsWaiterModalOpen(true);
            }}
            className="bg-white hover:bg-[#F1EDE3] text-[#173D32] border border-[#D4CCBB] py-2.5 px-3.5 rounded-lg font-medium text-xs transition-colors flex items-center gap-1.5"
          >
            <BellRing className="w-3.5 h-3.5 text-[#3B7657]" />
            <span>Request Bill</span>
          </button>
        </div>
      </div>
    </div>
  );
};
