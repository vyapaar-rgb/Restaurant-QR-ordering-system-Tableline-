import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Order, OrderStatus, WaiterCall } from '../../types';
import { api } from '../../services/api';
import { soundManager } from '../../utils/sound';
import {
  ChefHat,
  Volume2,
  VolumeX,
  Clock,
  Utensils,
  CheckCircle2,
  Bell,
  Check,
  Flame,
  RefreshCw,
} from 'lucide-react';

export const KitchenDisplay: React.FC = () => {
  const [tickets, setTickets] = useState<Order[]>([]);
  const [waiterCalls, setWaiterCalls] = useState<WaiterCall[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('active');
  const [filterTable, setFilterTable] = useState<string>('all');
  const [isMuted, setIsMuted] = useState<boolean>(soundManager.isMuted);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('');

  const previousTicketsRef = useRef<Order[]>([]);

  const fetchKdsData = useCallback(async () => {
    try {
      const [kdsRes, calls] = await Promise.all([
        api.getKdsOrders(),
        api.getWaiterCalls(true),
      ]);

      const currentTickets = kdsRes.tickets || [];

      if (previousTicketsRef.current.length > 0) {
        const prevIds = new Set(previousTicketsRef.current.map((t) => t.id));
        const hasNewOrder = currentTickets.some((t) => !prevIds.has(t.id));
        if (hasNewOrder) {
          soundManager.playNewOrderChime();
        }
      }

      previousTicketsRef.current = currentTickets;
      setTickets(currentTickets);
      setWaiterCalls(calls || []);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('KDS poll error:', err);
    }
  }, []);

  useEffect(() => {
    fetchKdsData();
    const interval = setInterval(fetchKdsData, 3000);
    return () => clearInterval(interval);
  }, [fetchKdsData]);

  const handleAdvanceStatus = async (ticket: Order) => {
    let nextStatus: OrderStatus;
    if (ticket.status === 'NEW ORDER') nextStatus = 'ACCEPTED';
    else if (ticket.status === 'ACCEPTED') nextStatus = 'PREPARING';
    else if (ticket.status === 'PREPARING') {
      nextStatus = 'READY';
      soundManager.playOrderReady();
    } else if (ticket.status === 'READY') nextStatus = 'SERVED';
    else return;

    try {
      await api.updateOrderStatus(ticket.id, nextStatus);
      await fetchKdsData();
    } catch (err: any) {
      alert(`Error updating ticket status: ${err.message}`);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!cancelReason.trim()) {
      alert('Please specify a cancellation reason');
      return;
    }
    try {
      await api.cancelOrder(orderId, cancelReason.trim());
      setCancellingOrderId(null);
      setCancelReason('');
      await fetchKdsData();
    } catch (err: any) {
      alert(`Error cancelling ticket: ${err.message}`);
    }
  };

  const handleResolveCall = async (callId: string) => {
    try {
      await api.resolveWaiterCall(callId);
      setWaiterCalls((prev) => prev.filter((c) => c.id !== callId));
    } catch {
      // ignore
    }
  };

  const toggleSound = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
    if (!muted) {
      soundManager.playNewOrderChime();
    }
  };

  const filteredTickets = tickets.filter((t) => {
    if (filterStatus === 'active') {
      if (t.status === 'SERVED' || t.status === 'CANCELLED') return false;
    } else if (filterStatus !== 'all') {
      if (t.status !== filterStatus) return false;
    }

    if (filterTable !== 'all') {
      if (t.tableNumber.padStart(2, '0') !== filterTable.padStart(2, '0')) return false;
    }

    return true;
  });

  const newOrdersCount = tickets.filter((t) => t.status === 'NEW ORDER').length;
  const preparingCount = tickets.filter(
    (t) => t.status === 'PREPARING' || t.status === 'ACCEPTED'
  ).length;
  const readyCount = tickets.filter((t) => t.status === 'READY').length;

  return (
    <div className="min-h-screen bg-[#101C18] text-[#F8F6F0] flex flex-col font-sans select-none">
      {/* Header */}
      <header className="bg-[#162621] border-b border-white/10 px-4 py-3.5 sticky top-[49px] z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3B7657] flex items-center justify-center text-white shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-semibold text-lg text-white tracking-[-0.02em]">
                  Kitchen Display System
                </h1>
                <span
                  className="w-2 h-2 rounded-full bg-[#558E6D]"
                  title="Live sync active"
                />
              </div>
              <p className="text-xs text-[#A9C7B4]">
                Demo Momos · Updated {lastUpdated.toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 bg-[#101C18] px-3 py-1.5 rounded-lg border border-white/10 text-xs font-medium tabular-nums">
              <span className={newOrdersCount > 0 ? 'text-[#F4CA8C] font-semibold' : 'text-[#949A94]'}>
                {newOrdersCount} New
              </span>
              <span className="text-white/20">|</span>
              <span className="text-[#D4E3D9]">{preparingCount} Cooking</span>
              <span className="text-white/20">|</span>
              <span className="text-[#7DA98F]">{readyCount} Ready</span>
            </div>

            <button
              type="button"
              onClick={toggleSound}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                isMuted
                  ? 'bg-[#2C1A17] text-[#E0B8B2] border-[#5E3028]'
                  : 'bg-[#1C382E] text-[#D4E3D9] border-[#3B7657]'
              }`}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isMuted ? 'Muted' : 'Sound on'}</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                setIsRefreshing(true);
                await fetchKdsData();
                setIsRefreshing(false);
              }}
              className="p-2 rounded-lg bg-[#101C18] hover:bg-[#1C382E] text-[#D4E3D9] border border-white/10 transition-colors"
              title="Refresh tickets"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'active', label: 'All Active' },
              { id: 'NEW ORDER', label: `New (${newOrdersCount})` },
              { id: 'PREPARING', label: `Cooking (${preparingCount})` },
              { id: 'READY', label: `Ready (${readyCount})` },
              { id: 'all', label: 'All Tickets' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterStatus === tab.id
                    ? 'bg-[#F8F6F0] text-[#173D32]'
                    : 'bg-[#101C18] text-[#D4E3D9] hover:bg-white/10 border border-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#A9C7B4]">Table:</span>
            <select
              value={filterTable}
              onChange={(e) => setFilterTable(e.target.value)}
              className="bg-[#101C18] border border-white/15 text-[#F8F6F0] rounded-lg px-2.5 py-1 text-xs font-medium focus:outline-none focus:border-[#558E6D]"
            >
              <option value="all">All Tables (01-10)</option>
              {Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, '0')).map((num) => (
                <option key={num} value={num}>
                  Table {num}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Waiter Calls */}
      {waiterCalls.length > 0 && (
        <div className="bg-[#2C2514] border-b border-[#B57B2E]/40 px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center gap-2.5 flex-wrap text-xs">
            <Bell className="w-4 h-4 text-[#D49A47] shrink-0" />
            <span className="font-semibold text-[#F4CA8C]">Service calls:</span>
            {waiterCalls.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-1.5 bg-[#D49A47]/15 text-[#F4CA8C] border border-[#D49A47]/30 px-2.5 py-1 rounded-md font-medium"
              >
                <span>
                  Table {c.tableNumber}: {c.message}
                </span>
                <button
                  type="button"
                  onClick={() => handleResolveCall(c.id)}
                  className="ml-1 hover:text-white bg-[#D49A47]/30 rounded p-0.5"
                  title="Mark handled"
                >
                  <Check className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tickets Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-5 overflow-y-auto">
        {filteredTickets.length === 0 ? (
          <div className="h-96 flex flex-col items-center justify-center text-center p-6 text-[#A9C7B4]">
            <ChefHat className="w-12 h-12 text-[#2E5F46] mb-3" />
            <h3 className="font-display text-lg font-semibold text-white mb-1">
              Kitchen is all clear
            </h3>
            <p className="text-xs text-[#A9C7B4] max-w-sm">
              No pending tickets match your current filters. New orders placed from any table will chime and appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTickets.map((ticket) => {
              const elapsed = ticket.elapsedMinutes ?? 0;
              const isNew = ticket.status === 'NEW ORDER';
              const isPreparing = ticket.status === 'PREPARING';
              const isAccepted = ticket.status === 'ACCEPTED';
              const isReady = ticket.status === 'READY';
              const isDelayed = elapsed >= 10;

              return (
                <div
                  key={ticket.id}
                  className={`rounded-xl border flex flex-col justify-between overflow-hidden bg-[#162621] ${
                    isNew
                      ? 'border-[#D49A47]'
                      : isReady
                      ? 'border-[#558E6D]'
                      : isDelayed
                      ? 'border-[#B57B2E]'
                      : 'border-white/10'
                  }`}
                >
                  <div
                    className={`p-3.5 border-b flex items-start justify-between ${
                      isNew
                        ? 'bg-[#2C2514] border-[#B57B2E]/40'
                        : isReady
                        ? 'bg-[#1D3C31] border-[#3B7657]/60'
                        : 'bg-[#13211C] border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-lg font-semibold text-white tabular-nums">
                          Table {ticket.tableNumber}
                        </span>
                        <span className="text-[10.5px] font-medium text-[#D4E3D9] bg-black/25 px-1.5 py-0.5 rounded tabular-nums">
                          R{ticket.roundNumber || 1}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-[#A9C7B4]">
                        #{ticket.id} · {ticket.customerName || 'Dine-In'}
                      </span>
                    </div>

                    <div className="text-right">
                      <div
                        className={`inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded tabular-nums ${
                          isDelayed
                            ? 'bg-[#B57B2E] text-white'
                            : 'bg-white/10 text-[#D4E3D9]'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>{elapsed}m</span>
                      </div>
                      {isDelayed && (
                        <span className="text-[10px] font-medium text-[#F4CA8C] block mt-0.5">
                          Priority
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 flex-1 space-y-2.5 overflow-y-auto max-h-72">
                    {ticket.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-[#101C18] p-2.5 rounded-lg border border-white/10 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-baseline gap-2">
                            <span className="w-5 h-5 rounded bg-[#3B7657] text-white font-semibold text-[11px] flex items-center justify-center shrink-0 tabular-nums">
                              {item.quantity}
                            </span>
                            <span className="font-medium text-[13px] text-white leading-snug">
                              {item.name}
                            </span>
                          </div>
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white/10 text-[#D4E3D9] shrink-0">
                            {item.customization?.portion || 'Full'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap pl-7 text-[11px]">
                          {item.customization?.spiceLevel && (
                            <span className="text-[#F4CA8C] bg-[#D49A47]/15 px-1.5 py-0.5 rounded">
                              {item.customization.spiceLevel.replace(' 🔥', '')}
                            </span>
                          )}
                          {item.customization?.addons?.map((a) => (
                            <span
                              key={a.id}
                              className="bg-white/10 text-[#D4E3D9] px-1.5 py-0.5 rounded"
                            >
                              +{a.name}
                            </span>
                          ))}
                        </div>

                        {item.customization?.specialInstructions && (
                          <div className="ml-7 text-[11px] text-[#F4CA8C] bg-[#D49A47]/15 border border-[#D49A47]/25 px-2 py-1 rounded">
                            Note: "{item.customization.specialInstructions}"
                          </div>
                        )}
                      </div>
                    ))}

                    {ticket.notes && (
                      <div className="text-[11.5px] text-[#F4CA8C] bg-[#D49A47]/15 border border-[#D49A47]/30 p-2 rounded-lg">
                        Kitchen note: "{ticket.notes}"
                      </div>
                    )}
                  </div>

                  <div className="p-3 bg-[#101C18] border-t border-white/10 space-y-2">
                    {isNew && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(ticket)}
                        className="w-full py-2.5 px-4 rounded-lg font-semibold text-xs bg-[#D49A47] hover:bg-[#B57B2E] text-[#101C18] transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>Accept Ticket</span>
                      </button>
                    )}

                    {isAccepted && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(ticket)}
                        className="w-full py-2.5 px-4 rounded-lg font-semibold text-xs bg-[#F8F6F0] hover:bg-white text-[#173D32] transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Flame className="w-4 h-4" />
                        <span>Start Preparing</span>
                      </button>
                    )}

                    {isPreparing && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(ticket)}
                        className="w-full py-2.5 px-4 rounded-lg font-semibold text-xs bg-[#3B7657] hover:bg-[#4E8C6B] text-white transition-colors flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Mark Ready</span>
                      </button>
                    )}

                    {isReady && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(ticket)}
                        className="w-full py-2.5 px-4 rounded-lg font-semibold text-xs bg-white/15 hover:bg-white/25 text-white transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Utensils className="w-4 h-4" />
                        <span>Mark Served</span>
                      </button>
                    )}

                    <div className="flex justify-between items-center text-[11px] pt-0.5">
                      <span className="text-[#949A94]">{ticket.status}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCancellingOrderId(cancellingOrderId === ticket.id ? null : ticket.id)
                        }
                        className="text-[#E0B8B2] hover:text-white underline underline-offset-2"
                      >
                        Cancel
                      </button>
                    </div>

                    {cancellingOrderId === ticket.id && (
                      <div className="p-2.5 rounded-lg bg-[#2C1A17] border border-[#5E3028] space-y-2 mt-1">
                        <input
                          type="text"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="Reason for cancellation..."
                          className="w-full px-2.5 py-1.5 text-xs bg-[#101C18] border border-white/15 rounded text-white focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setCancellingOrderId(null)}
                            className="px-2 py-1 text-xs text-[#D4E3D9]"
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(ticket.id)}
                            className="px-2.5 py-1 text-xs font-semibold bg-[#A44234] text-white rounded"
                          >
                            Confirm
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
