import React, { useState } from 'react';
import { TransportPermit } from '../types/permit';
import { getPermitStatus, formatDateDDMMYYYY, toInputDate } from '../services/permitService';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Wallet,
  ArrowRight,
  Plus,
  Truck,
  Check,
  Copy,
  ShieldCheck,
  FilePlus2
} from 'lucide-react';

interface DashboardProps {
  permits: TransportPermit[];
  onNavigateToPermits: (filter?: string) => void;
  onAddNew: () => void;
  onQuickAddPermitNo: (id: string, permitNo: string, issueDate?: string) => Promise<void>;
  onDuplicate: (permit: TransportPermit) => void;
  onViewReport: (permit: TransportPermit) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  permits,
  onNavigateToPermits,
  onAddNew,
  onQuickAddPermitNo,
  onDuplicate,
  onViewReport
}) => {
  const [ticketInputs, setTicketInputs] = useState<Record<string, string>>({});
  const [dateInputs, setDateInputs] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const todayInputStr = toInputDate(formatDateDDMMYYYY(new Date()));

  let needToApplyCount = 0;
  let validCount = 0;
  let expiringSoonCount = 0;
  let expiredCount = 0;
  let pendingPaymentCount = 0;
  let totalOMR = 0;
  let omanCount = 0;
  let otherCount = 0;

  const urgentExpiryList: TransportPermit[] = [];
  const needToApplyList: TransportPermit[] = [];
  const pendingPaymentList: TransportPermit[] = [];

  permits.forEach((p) => {
    const { status } = getPermitStatus(p.deliveryDate, p.permitIssueDate, p.transportPermitNo);
    if (status === 'Need to Apply') {
      needToApplyCount++;
      needToApplyList.push(p);
    } else if (status === 'Pending Payment') {
      pendingPaymentCount++;
      pendingPaymentList.push(p);
    } else if (status === 'Valid') {
      validCount++;
    } else if (status === 'Expiring Soon') {
      expiringSoonCount++;
      urgentExpiryList.push(p);
    } else if (status === 'Expired') {
      expiredCount++;
      urgentExpiryList.push(p);
    }

    const amt = parseFloat(p.amtPaidInOMR || '0');
    if (!isNaN(amt) && p.permitIssueDate?.trim()) {
      totalOMR += amt;
    }

    const c = (p.registeredCountry || '').toUpperCase();
    if (c.includes('OMAN') || c === 'OM') omanCount++;
    else otherCount++;
  });

  // Save ONLY the Ticket No. for Need to Apply items (moves them to Payment Pending)
  const handleSaveTicketOnly = async (p: TransportPermit) => {
    const ticketVal = (ticketInputs[p.id] ?? '').trim();
    if (!ticketVal) return;
    setSavingId(p.id);
    await onQuickAddPermitNo(p.id, ticketVal);
    setTicketInputs((prev) => {
      const next = { ...prev };
      delete next[p.id];
      return next;
    });
    setSavingId(null);
  };

  // Save Payment Date for Payment Pending items (already have Ticket No.)
  const handleMarkPaid = async (p: TransportPermit) => {
    const selectedDate = dateInputs[p.id] || todayInputStr;
    if (!selectedDate) return;
    setSavingId(p.id);
    await onQuickAddPermitNo(p.id, p.transportPermitNo, selectedDate);
    setDateInputs((prev) => {
      const next = { ...prev };
      delete next[p.id];
      return next;
    });
    setSavingId(null);
  };

  const tillValidCount = validCount + expiringSoonCount;

  const kpiCards = [
    {
      label: 'Total Permits',
      count: permits.length,
      filter: 'all',
      icon: FileText,
      color: 'text-blue-600 bg-blue-50 border-blue-200'
    },
    {
      label: 'Need to Apply',
      count: needToApplyCount,
      filter: 'Need to Apply',
      icon: FilePlus2,
      color: 'text-sky-600 bg-sky-50 border-sky-200'
    },
    {
      label: 'Payment Pending',
      count: pendingPaymentCount,
      filter: 'Payment Pending',
      icon: Wallet,
      color: 'text-purple-600 bg-purple-50 border-purple-200'
    },
    {
      label: 'Till Valid',
      count: tillValidCount,
      filter: 'Till Valid',
      icon: ShieldCheck,
      color: 'text-teal-600 bg-teal-50 border-teal-200'
    },
    {
      label: 'Valid',
      count: validCount,
      filter: 'Valid',
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200'
    },
    {
      label: 'Expiring Soon (1d)',
      count: expiringSoonCount,
      filter: 'Expiring Soon',
      icon: Clock,
      color: 'text-amber-600 bg-amber-50 border-amber-200'
    },
    {
      label: 'Expired',
      count: expiredCount,
      filter: 'Expired',
      icon: AlertTriangle,
      color: 'text-red-600 bg-red-50 border-red-200'
    }
  ];

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      {/* Top Action Hero Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            Operations Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track permit expiries, Oman/GCC fee rules, and pending payments in real time.
          </p>
        </div>

        <div className="flex items-center">
          <button
            onClick={onAddNew}
            className="w-full sm:w-auto px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm shadow-blue-600/20 transition flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>New Permit</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              onClick={() => onNavigateToPermits(card.filter)}
              className="text-left p-4 rounded-2xl border border-slate-200/90 bg-white hover:border-blue-300 hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-600">{card.label}</span>
                <div className={`p-1.5 rounded-xl border ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">{card.count}</span>
                <span className="text-[10px] text-blue-600 font-medium opacity-80 group-hover:opacity-100 flex items-center gap-0.5">
                  View <ArrowRight className="w-2.5 h-2.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fleet & OMR Totals Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Total Paid Fees</span>
            <div className="text-xl font-bold text-emerald-700 mt-0.5">{totalOMR.toFixed(3)} OMR</div>
          </div>
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-600">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Oman Trucks (0.400 OMR)</span>
            <div className="text-xl font-bold text-slate-900 mt-0.5">{omanCount} Permits</div>
          </div>
          <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-blue-600">
            <Truck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Other GCC (70.000 OMR)</span>
            <div className="text-xl font-bold text-slate-900 mt-0.5">{otherCount} Permits</div>
          </div>
          <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-700">
            <Truck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Actionable Workbench: Need to Apply + Payment Pending */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Need to Apply (No Ticket No yet) */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 bg-sky-50/70 border-b border-sky-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FilePlus2 className="w-4 h-4 text-sky-600" />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Need to Apply ({needToApplyList.length})
              </h2>
            </div>
            <button
              onClick={() => onNavigateToPermits('Need to Apply')}
              className="text-[11px] font-semibold text-sky-700 hover:underline"
            >
              See all
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {needToApplyList.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                All permits have a Ticket / Draft number assigned.
              </div>
            ) : (
              needToApplyList.slice(0, 5).map((p) => (
                <div key={p.id} className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onViewReport(p)}
                        title="View Full Report & QR"
                        className="font-mono font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        {p.id}
                      </button>
                      <span className="font-semibold text-slate-800">Truck {p.truckNo}</span>
                      <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-medium text-slate-700">
                        {p.registeredCountry}
                      </span>
                    </div>
                    <span className="font-bold text-emerald-700 text-xs shrink-0">{p.amtPaidInOMR} OMR</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-500">
                    <span className="truncate max-w-[200px]" title={p.driver || 'N/A'}>
                      Driver: <span className="font-medium text-slate-700">{p.driver || 'N/A'}</span>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="font-mono truncate max-w-[200px]" title={p.invoiceNumber || 'N/A'}>
                      Inv: <span className="font-medium text-slate-700">{p.invoiceNumber || 'N/A'}</span>
                    </span>
                  </div>

                  {/* Direct Inline Ticket No. Entry (moves record to Payment Pending) */}
                  <div className="flex items-center gap-2 pt-0.5 min-w-0">
                    <input
                      type="text"
                      value={ticketInputs[p.id] || ''}
                      onChange={(e) => setTicketInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      placeholder="Enter Draft / Ticket No..."
                      className="flex-1 h-9 min-w-0 px-3 bg-slate-50 border border-sky-300 rounded-lg text-xs text-slate-900 font-mono placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveTicketOnly(p)}
                      disabled={savingId === p.id || !(ticketInputs[p.id] || '').trim()}
                      className="h-9 px-3.5 bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition shrink-0 whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{savingId === p.id ? 'Saving...' : 'Save Ticket'}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Payments (Has Ticket No, Missing Payment Date) */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 bg-purple-50/70 border-b border-purple-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-purple-600" />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Payment Pending ({pendingPaymentList.length})
              </h2>
            </div>
            <button
              onClick={() => onNavigateToPermits('Payment Pending')}
              className="text-[11px] font-semibold text-purple-700 hover:underline"
            >
              See all
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {pendingPaymentList.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No tickets waiting for payment right now.
              </div>
            ) : (
              pendingPaymentList.slice(0, 5).map((p) => (
                <div key={p.id} className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onViewReport(p)}
                        title="View Full Report & QR"
                        className="font-mono font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        {p.id}
                      </button>
                      <span className="font-semibold text-slate-800">Truck {p.truckNo}</span>
                      <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-medium text-slate-700">
                        {p.registeredCountry}
                      </span>
                      <button
                        type="button"
                        onClick={() => onViewReport(p)}
                        title="Click to open full report with QR code"
                        className="px-1.5 py-0.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded text-[10px] font-mono font-semibold text-purple-700 transition cursor-pointer"
                      >
                        #{p.transportPermitNo}
                      </button>
                    </div>
                    <span className="font-bold text-emerald-700 text-xs shrink-0">{p.amtPaidInOMR} OMR</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-500">
                    <span className="truncate max-w-[200px]" title={p.driver || 'N/A'}>
                      Driver: <span className="font-medium text-slate-700">{p.driver || 'N/A'}</span>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="font-mono truncate max-w-[200px]" title={p.invoiceNumber || 'N/A'}>
                      Inv: <span className="font-medium text-slate-700">{p.invoiceNumber || 'N/A'}</span>
                    </span>
                  </div>

                  {/* Direct Inline Payment Date Update (single clean row) */}
                  <div className="flex items-center gap-2 pt-0.5 min-w-0">
                    <label className="text-[11px] font-medium text-slate-500 shrink-0 whitespace-nowrap">
                      Payment Date:
                    </label>
                    <input
                      type="date"
                      aria-label="Payment Date"
                      title="Payment / Permit Issue Date"
                      value={dateInputs[p.id] ?? todayInputStr}
                      onChange={(e) => setDateInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      className="flex-1 h-9 min-w-0 px-2.5 bg-slate-50 border border-purple-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => handleMarkPaid(p)}
                      disabled={savingId === p.id}
                      className="h-9 px-3.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition shrink-0 whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{savingId === p.id ? 'Saving...' : 'Mark Paid'}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Expiry Alerts (1-Day Expiring Soon & Expired) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="px-4 py-3.5 bg-amber-50/70 border-b border-amber-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Expiry Alerts ({urgentExpiryList.length})
            </h2>
          </div>
          <button
            onClick={() => onNavigateToPermits('Expiring Soon')}
            className="text-[11px] font-semibold text-amber-700 hover:underline"
          >
            Expiring Soon
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y divide-slate-100 md:divide-y-0">
          {urgentExpiryList.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 md:col-span-2">
              No expired or 1-day expiring permits right now.
            </div>
          ) : (
            urgentExpiryList.slice(0, 6).map((p) => {
              const info = getPermitStatus(p.deliveryDate, p.permitIssueDate, p.transportPermitNo);
              return (
                <div key={p.id} className="p-3.5 flex items-center justify-between gap-3 md:border-b md:border-slate-100 md:odd:border-r">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onViewReport(p)}
                        title="View Full Report & QR"
                        className="font-mono font-bold text-blue-600 hover:underline text-xs cursor-pointer"
                      >
                        {p.id}
                      </button>
                      {p.transportPermitNo && (
                        <button
                          type="button"
                          onClick={() => onViewReport(p)}
                          title="Open Full Report & QR"
                          className="px-1.5 py-0.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200 rounded text-[10px] font-mono font-semibold text-slate-700 transition cursor-pointer"
                        >
                          {p.transportPermitNo}
                        </button>
                      )}
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${info.colorClass}`}>
                        {info.label}
                      </span>
                    </div>
                    <div className="text-xs text-slate-700 mt-1 truncate">
                      Truck <span className="font-semibold">{p.truckNo}</span> • {p.consignee}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      Expiry: {p.deliveryDate}
                    </div>
                  </div>

                  <button
                    onClick={() => onDuplicate(p)}
                    title="Copy row with new Tracking ID"
                    className="shrink-0 px-3 py-1.5 bg-slate-100 hover:bg-blue-600 text-slate-700 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
