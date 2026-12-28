import React, { useState } from 'react';
import { TransportPermit } from '../types/permit';
import { getPermitStatus, formatDateDDMMYYYY, toInputDate } from '../services/permitService';
import {
  Search,
  Edit3,
  Trash2,
  Copy,
  AlertCircle,
  CheckCircle,
  Clock,
  Truck,
  Filter,
  Calendar,
  Wallet,
  Check,
  ClipboardCopy,
  FilePlus2
} from 'lucide-react';

interface PermitTableProps {
  permits: TransportPermit[];
  onEdit: (permit: TransportPermit) => void;
  onRequestDelete: (permit: TransportPermit) => void;
  onDuplicate: (permit: TransportPermit) => void;
  onQuickAddPermitNo: (id: string, permitNo: string, issueDate?: string) => Promise<void>;
  onCopyRowText: (permit: TransportPermit) => void;
  onViewReport: (permit: TransportPermit) => void;
  selectedFilter: string;
  onSelectFilter: (filter: string) => void;
}

export const PermitTable: React.FC<PermitTableProps> = ({
  permits,
  onEdit,
  onRequestDelete,
  onDuplicate,
  onQuickAddPermitNo,
  onCopyRowText,
  onViewReport,
  selectedFilter,
  onSelectFilter
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [countryFilter, setCountryFilter] = useState('ALL');
  const [ticketInputs, setTicketInputs] = useState<Record<string, string>>({});
  const [dateInputs, setDateInputs] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const todayInputStr = toInputDate(formatDateDDMMYYYY(new Date()));

  const filteredPermits = permits.filter((p) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      (p.id && p.id.toLowerCase().includes(term)) ||
      (p.boeType && p.boeType.toLowerCase().includes(term)) ||
      (p.invoiceNumber && p.invoiceNumber.toLowerCase().includes(term)) ||
      (p.truckNo && p.truckNo.toLowerCase().includes(term)) ||
      (p.transportPermitNo && p.transportPermitNo.toLowerCase().includes(term)) ||
      (p.consignee && p.consignee.toLowerCase().includes(term)) ||
      (p.driver && p.driver.toLowerCase().includes(term)) ||
      (p.ownerName && p.ownerName.toLowerCase().includes(term));

    if (!matchesSearch) return false;

    const { status } = getPermitStatus(p.deliveryDate, p.permitIssueDate, p.transportPermitNo);

    if (selectedFilter === 'Need to Apply' && status !== 'Need to Apply') return false;
    if (selectedFilter === 'Payment Pending' && status !== 'Pending Payment') return false;
    if (selectedFilter === 'Till Valid' && status !== 'Valid' && status !== 'Expiring Soon') return false;
    if (selectedFilter === 'Valid' && status !== 'Valid') return false;
    if (selectedFilter === 'Expiring Soon' && status !== 'Expiring Soon') return false;
    if (selectedFilter === 'Expired' && status !== 'Expired') return false;

    if (countryFilter !== 'ALL' && p.registeredCountry?.toUpperCase() !== countryFilter) return false;

    return true;
  });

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

  const handleSaveTicket = async (p: TransportPermit) => {
    const ticketVal = (ticketInputs[p.id] ?? p.transportPermitNo ?? '').trim();
    const selectedDate = dateInputs[p.id] || todayInputStr;
    if (!selectedDate) return;
    setSavingId(p.id);
    await onQuickAddPermitNo(p.id, ticketVal, selectedDate);
    setTicketInputs((prev) => {
      const next = { ...prev };
      delete next[p.id];
      return next;
    });
    setDateInputs((prev) => {
      const next = { ...prev };
      delete next[p.id];
      return next;
    });
    setSavingId(null);
  };

  return (
    <div className="space-y-4 mb-24 md:mb-6">
      {/* Search & Filters Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ID, truck, permit, consignee..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex sm:hidden items-center space-x-1.5 bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-2 flex-1">
            <select
              value={selectedFilter}
              onChange={(e) => onSelectFilter(e.target.value)}
              className="bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer w-full"
            >
              <option value="all">All Status</option>
              <option value="Need to Apply">Need to Apply</option>
              <option value="Payment Pending">Payment Pending</option>
              <option value="Till Valid">Till Valid (Valid + Expiring)</option>
              <option value="Valid">Valid</option>
              <option value="Expiring Soon">Expiring Soon (1d)</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          <div className="flex items-center space-x-2 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 flex-1 sm:flex-initial">
            <Filter className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="bg-transparent text-slate-800 text-xs font-medium focus:outline-none cursor-pointer w-full"
            >
              <option value="ALL">All Countries</option>
              <option value="UAE">UAE</option>
              <option value="OMAN">OMAN</option>
              <option value="KSA">KSA</option>
              <option value="QATAR">QATAR</option>
              <option value="BAHRAIN">BAHRAIN</option>
              <option value="KUWAIT">KUWAIT</option>
            </select>
          </div>

          {selectedFilter !== 'all' && (
            <button
              onClick={() => onSelectFilter('all')}
              className="hidden sm:inline-flex text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-2 rounded-xl hover:bg-blue-100 transition font-medium whitespace-nowrap"
            >
              {selectedFilter} ✕
            </button>
          )}
        </div>
      </div>

      {/* MOBILE VIEW: Enterprise Cards with Direct Inline Permit No Entry */}
      <div className="block sm:hidden space-y-3.5">
        {filteredPermits.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-400 text-xs shadow-sm">
            No transport permits found matching your criteria.
          </div>
        ) : (
          filteredPermits.map((p) => {
            const statusInfo = getPermitStatus(p.deliveryDate, p.permitIssueDate, p.transportPermitNo);
            const isNeedToApply = statusInfo.status === 'Need to Apply';
            const isPendingPayment = statusInfo.status === 'Pending Payment';

            const cardBorder =
              statusInfo.status === 'Expired'
                ? 'border-red-300 bg-red-50/20'
                : statusInfo.status === 'Expiring Soon'
                ? 'border-amber-300 bg-amber-50/20'
                : statusInfo.status === 'Need to Apply'
                ? 'border-sky-300 bg-sky-50/20'
                : statusInfo.status === 'Pending Payment'
                ? 'border-purple-300 bg-purple-50/20'
                : 'border-slate-200/90 bg-white';

            return (
              <div key={p.id} className={`border rounded-2xl p-4 shadow-sm space-y-3.5 transition ${cardBorder}`}>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => onViewReport(p)}
                      title="View Full Report & QR"
                      className="font-mono font-bold text-blue-600 hover:underline text-sm tracking-tight cursor-pointer"
                    >
                      {p.id}
                    </button>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border inline-flex items-center gap-1 ${statusInfo.colorClass}`}>
                      {statusInfo.status === 'Expired' && <AlertCircle className="w-3 h-3 text-red-600" />}
                      {statusInfo.status === 'Expiring Soon' && <Clock className="w-3 h-3 text-amber-600" />}
                      {statusInfo.status === 'Need to Apply' && <FilePlus2 className="w-3 h-3 text-sky-600" />}
                      {statusInfo.status === 'Pending Payment' && <Wallet className="w-3 h-3 text-purple-600" />}
                      {statusInfo.status === 'Valid' && <CheckCircle className="w-3 h-3 text-emerald-600" />}
                      {statusInfo.label}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 bg-slate-100 border border-slate-200 rounded-md text-[10px] font-semibold text-slate-700">
                    {p.registeredCountry || 'UAE'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50/80 p-3 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block mb-0.5">Truck No</span>
                    <span className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                      <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" /> {p.truckNo || '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block mb-0.5">Consignee</span>
                    <span className="font-semibold text-slate-800 truncate block" title={p.consignee}>
                      {p.consignee || '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block mb-0.5">Expiry Date</span>
                    <span className="font-bold text-amber-700 font-mono flex items-center gap-1 text-xs">
                      <Calendar className="w-3.5 h-3.5 shrink-0" /> {p.deliveryDate || '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-semibold block mb-0.5">Amt Paid (OMR)</span>
                    <span className="font-bold text-emerald-700 flex items-center gap-1.5 text-xs">
                      <Wallet className="w-3.5 h-3.5 shrink-0 text-emerald-600" /> {p.amtPaidInOMR || '-'} OMR
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-[11px] text-slate-400">Driver Full Name:</span>
                    <span className="font-medium text-slate-800">{p.driver || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-[11px] text-slate-400">Owner / Co.:</span>
                    <span className="font-medium text-slate-800 truncate max-w-[180px]">{p.ownerName || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-[11px] text-slate-400">Portal ID / Pass:</span>
                    <span className="font-mono font-semibold text-slate-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[11px]">
                      {p.ownerIdCrUserId || '-'} / {p.password || '-'}
                    </span>
                  </div>
                </div>

                {/* Inline Payment Date Update (and Ticket No if missing) */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Permit / Ticket #</span>
                    {p.transportPermitNo ? (
                      <button
                        type="button"
                        onClick={() => onViewReport(p)}
                        title="Click to open full report with QR code"
                        className="font-mono text-blue-700 font-bold bg-blue-50 hover:bg-blue-100 px-2.5 py-0.5 rounded border border-blue-200 text-xs transition cursor-pointer"
                      >
                        {p.transportPermitNo}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onViewReport(p)}
                        title="Click to open full report"
                        className="px-2 py-0.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[10px] font-semibold rounded-md transition cursor-pointer"
                      >
                        Not Assigned
                      </button>
                    )}
                  </div>

                  {isNeedToApply && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={ticketInputs[p.id] || ''}
                        onChange={(e) => setTicketInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        placeholder="Enter Draft / Ticket No..."
                        className="flex-1 min-w-0 px-3 py-2 bg-white border border-sky-300 rounded-xl text-xs font-mono placeholder:font-sans text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveTicketOnly(p)}
                        disabled={savingId === p.id || !(ticketInputs[p.id] || '').trim()}
                        className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{savingId === p.id ? '...' : 'Save'}</span>
                      </button>
                    </div>
                  )}

                  {isPendingPayment && (
                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        title="Payment / Permit Issue Date"
                        value={dateInputs[p.id] ?? todayInputStr}
                        onChange={(e) => setDateInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        className="flex-1 min-w-0 px-3 py-2 bg-white border border-purple-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveTicket(p)}
                        disabled={savingId === p.id}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{savingId === p.id ? '...' : 'Mark Paid'}</span>
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-end space-x-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onCopyRowText(p)}
                      title="Copy Row Data to Clipboard"
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition shadow-sm"
                    >
                      <ClipboardCopy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicate(p)}
                      title="Duplicate Row with New ID"
                      className="px-3 py-2 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white rounded-xl transition shadow-sm text-xs font-semibold flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(p)}
                      title="Edit Permit"
                      className="p-2 bg-slate-100 hover:bg-emerald-600 text-slate-700 hover:text-white rounded-xl transition shadow-sm"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(p)}
                      title="Delete Permit"
                      className="p-2 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white rounded-xl transition shadow-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DESKTOP VIEW: Full Spreadsheet Table with Highlighted Rows, Clickable QR Report & Inline Payment Date */}
      <div className="hidden sm:block bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 text-[11px] font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3.5 px-4">ID</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Truck No</th>
                <th className="py-3.5 px-4">Country</th>
                <th className="py-3.5 px-4">Consignee</th>
                <th className="py-3.5 px-4">Permit Issue</th>
                <th className="py-3.5 px-4">Expiry Date</th>
                <th className="py-3.5 px-4">Permit / Ticket No</th>
                <th className="py-3.5 px-4">Amt (OMR)</th>
                <th className="py-3.5 px-4">Driver Full Name</th>
                <th className="py-3.5 px-4">Portal Login</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredPermits.length === 0 ? (
                <tr>
                  <td colSpan={12} className="text-center py-16 text-slate-400">
                    No transport permit records found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredPermits.map((p) => {
                  const statusInfo = getPermitStatus(p.deliveryDate, p.permitIssueDate, p.transportPermitNo);
                  const isNeedToApply = statusInfo.status === 'Need to Apply';
                  const isPendingPayment = statusInfo.status === 'Pending Payment';

                  const rowBg =
                    statusInfo.status === 'Expired'
                      ? 'bg-red-50/40 hover:bg-red-50/80'
                      : statusInfo.status === 'Expiring Soon'
                      ? 'bg-amber-50/40 hover:bg-amber-50/80'
                      : statusInfo.status === 'Need to Apply'
                      ? 'bg-sky-50/30 hover:bg-sky-50/60'
                      : statusInfo.status === 'Pending Payment'
                      ? 'bg-purple-50/30 hover:bg-purple-50/60'
                      : 'hover:bg-slate-50';

                  return (
                    <tr key={p.id} className={`${rowBg} transition group`}>
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-600 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewReport(p)}
                          title="Open Full Permit Report & QR Code"
                          className="hover:underline cursor-pointer"
                        >
                          {p.id}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold inline-flex items-center gap-1.5 border ${statusInfo.colorClass}`}>
                          {statusInfo.status === 'Expired' && <AlertCircle className="w-3 h-3 text-red-600" />}
                          {statusInfo.status === 'Expiring Soon' && <Clock className="w-3 h-3 text-amber-600" />}
                          {statusInfo.status === 'Need to Apply' && <FilePlus2 className="w-3 h-3 text-sky-600" />}
                          {statusInfo.status === 'Pending Payment' && <Wallet className="w-3 h-3 text-purple-600" />}
                          {statusInfo.status === 'Valid' && <CheckCircle className="w-3 h-3 text-emerald-600" />}
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="p-1 bg-slate-100 rounded-md text-slate-600">
                            <Truck className="w-3.5 h-3.5 text-blue-600" />
                          </div>
                          <span>{p.truckNo || '-'}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded-md text-[10px] font-medium text-slate-800">
                          {p.registeredCountry || 'UAE'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 font-medium max-w-[150px] truncate" title={p.consignee}>
                        {p.consignee || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                        {p.permitIssueDate || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-amber-700 font-semibold whitespace-nowrap font-mono text-[11px]">
                        {p.deliveryDate || '-'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {p.transportPermitNo ? (
                            <button
                              type="button"
                              onClick={() => onViewReport(p)}
                              title="Click to open full report with QR code"
                              className="font-mono font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-0.5 rounded border border-blue-200 text-[11px] transition cursor-pointer"
                            >
                              {p.transportPermitNo}
                            </button>
                          ) : isNeedToApply ? (
                            <>
                              <input
                                type="text"
                                value={ticketInputs[p.id] || ''}
                                onChange={(e) => setTicketInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                                placeholder="Ticket #"
                                className="w-28 px-2 py-1 bg-white border border-sky-300 rounded-lg text-[11px] font-mono placeholder:font-sans text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveTicketOnly(p)}
                                disabled={savingId === p.id || !(ticketInputs[p.id] || '').trim()}
                                title="Save Ticket No. (Move to Payment Pending)"
                                className="px-2 py-1 bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition"
                              >
                                <Check className="w-3 h-3" />
                                <span>Save</span>
                              </button>
                            </>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}

                          {isPendingPayment && (
                            <>
                              <input
                                type="date"
                                title="Payment / Permit Issue Date"
                                value={dateInputs[p.id] ?? todayInputStr}
                                onChange={(e) => setDateInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                                className="w-30 px-1.5 py-1 bg-white border border-purple-300 rounded-lg text-[11px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveTicket(p)}
                                disabled={savingId === p.id}
                                title="Save Payment Date (Mark Paid)"
                                className="px-2 py-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition"
                              >
                                <Check className="w-3 h-3" />
                                <span>Paid</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-600 whitespace-nowrap">
                        {p.amtPaidInOMR ? `${p.amtPaidInOMR} OMR` : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-[130px] truncate" title={p.driver}>
                        {p.driver || '-'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-mono text-[11px] bg-amber-50 text-slate-800 px-2 py-0.5 rounded border border-amber-200 font-semibold">
                          {p.ownerIdCrUserId || '-'} / {p.password || '-'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            type="button"
                            onClick={() => onCopyRowText(p)}
                            title="Copy Full Row to Clipboard"
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition shadow-sm"
                          >
                            <ClipboardCopy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicate(p)}
                            title="Copy / Duplicate Row with New ID"
                            className="p-1.5 bg-slate-100 hover:bg-blue-600 text-slate-600 hover:text-white rounded-lg transition shadow-sm"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(p)}
                            title="Edit Permit"
                            className="p-1.5 bg-slate-100 hover:bg-emerald-600 text-slate-600 hover:text-white rounded-lg transition shadow-sm"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDelete(p)}
                            title="Delete Permit"
                            className="p-1.5 bg-slate-100 hover:bg-red-600 text-slate-600 hover:text-white rounded-lg transition shadow-sm"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between text-xs text-slate-500 shadow-sm">
        <div>
          Showing <span className="font-bold text-slate-800">{filteredPermits.length}</span> of{' '}
          <span className="font-bold text-slate-800">{permits.length}</span> records
        </div>
        <div className="text-[11px] text-slate-400 font-mono">Database: transportPermits (Firebase)</div>
      </div>
    </div>
  );
};
