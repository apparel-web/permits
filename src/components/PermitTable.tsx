import React, { useState } from 'react';
import { TransportPermit } from '../types/permit';
import { getPermitStatus } from '../services/permitService';
import { Search, Edit3, Trash2, Copy, AlertCircle, CheckCircle, Truck, Filter } from 'lucide-react';

interface PermitTableProps {
  permits: TransportPermit[];
  onEdit: (permit: TransportPermit) => void;
  onDelete: (id: string) => void;
  onDuplicate: (permit: TransportPermit) => void;
  selectedFilter: string;
  onSelectFilter: (filter: string) => void;
}

export const PermitTable: React.FC<PermitTableProps> = ({
  permits,
  onEdit,
  onDelete,
  onDuplicate,
  selectedFilter,
  onSelectFilter
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [countryFilter, setCountryFilter] = useState('ALL');

  const filteredPermits = permits.filter(p => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      (p.id && p.id.toLowerCase().includes(term)) ||
      (p.truckNo && p.truckNo.toLowerCase().includes(term)) ||
      (p.transportPermitNo && p.transportPermitNo.toLowerCase().includes(term)) ||
      (p.consignee && p.consignee.toLowerCase().includes(term)) ||
      (p.driver && p.driver.toLowerCase().includes(term)) ||
      (p.ownerName && p.ownerName.toLowerCase().includes(term));

    if (!matchesSearch) return false;

    const { status } = getPermitStatus(p.deliveryDate);
    const isPending = !p.transportPermitNo || p.remarks?.toLowerCase().includes('pending');

    if (selectedFilter === 'Valid' && status !== 'Valid') return false;
    if (selectedFilter === 'Expiring Soon' && status !== 'Expiring Soon') return false;
    if (selectedFilter === 'Expired' && status !== 'Expired') return false;
    if (selectedFilter === 'Payment Pending' && !isPending) return false;

    if (countryFilter !== 'ALL' && p.registeredCountry?.toUpperCase() !== countryFilter) return false;

    return true;
  });

  return (
    <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col">
      <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/40">
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by truck no, permit, consignee..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
          <div className="flex items-center space-x-2 bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2">
            <Filter className="w-3.5 h-3.5 text-blue-400" />
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="bg-transparent text-white text-xs focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-slate-900">All Countries</option>
              <option value="UAE" className="bg-slate-900">UAE</option>
              <option value="OMAN" className="bg-slate-900">OMAN</option>
              <option value="KSA" className="bg-slate-900">KSA</option>
              <option value="QATAR" className="bg-slate-900">QATAR</option>
            </select>
          </div>

          {selectedFilter !== 'all' && (
            <button
              onClick={() => onSelectFilter('all')}
              className="text-xs bg-blue-600/20 text-blue-300 border border-blue-500/30 px-3.5 py-2 rounded-xl hover:bg-blue-600/30 transition font-medium"
            >
              Filter: {selectedFilter} ✕
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/80 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <th className="py-3.5 px-4">ID</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Truck No</th>
              <th className="py-3.5 px-4">Country</th>
              <th className="py-3.5 px-4">Consignee</th>
              <th className="py-3.5 px-4">Permit Issue</th>
              <th className="py-3.5 px-4">Expiry Date</th>
              <th className="py-3.5 px-4">Permit No</th>
              <th className="py-3.5 px-4">Amt (OMR)</th>
              <th className="py-3.5 px-4">Driver</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-xs">
            {filteredPermits.length === 0 ? (
              <tr>
                <td colSpan={11} className="text-center py-16 text-slate-500">
                  No transport permit records found matching your criteria.
                </td>
              </tr>
            ) : (
              filteredPermits.map((p) => {
                const { status, colorClass } = getPermitStatus(p.deliveryDate);
                const isPendingPayment = !p.transportPermitNo || p.remarks?.toLowerCase().includes('pending');

                return (
                  <tr key={p.id} className="hover:bg-slate-800/40 transition group">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-400 whitespace-nowrap">
                      {p.id}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold inline-flex items-center gap-1.5 ${colorClass}`}>
                        {status === 'Expired' && <AlertCircle className="w-3 h-3 text-red-600 animate-bounce" />}
                        {status === 'Valid' && <CheckCircle className="w-3 h-3 text-emerald-600" />}
                        {status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white flex items-center gap-2 whitespace-nowrap">
                      <div className="p-1 bg-slate-800 rounded-md text-slate-300">
                        <Truck className="w-3.5 h-3.5 text-blue-400" />
                      </div>
                      {p.truckNo || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-slate-800/90 border border-slate-700/80 rounded-md text-[10px] font-medium text-slate-200">
                        {p.registeredCountry || 'UAE'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-200 font-medium max-w-[160px] truncate" title={p.consignee}>
                      {p.consignee || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap font-mono text-[11px]">
                      {p.permitIssueDate || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-amber-300 font-semibold whitespace-nowrap font-mono text-[11px]">
                      {p.deliveryDate || '-'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {isPendingPayment ? (
                        <span className="px-2.5 py-1 bg-purple-950/90 border border-purple-500/40 text-purple-300 text-[10px] font-semibold rounded-lg animate-pulse inline-block">
                          Payment Pending
                        </span>
                      ) : (
                        <span className="font-mono text-slate-200 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700/60">{p.transportPermitNo}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-400 whitespace-nowrap">
                      {p.amtPaidInOMR ? `${p.amtPaidInOMR} OMR` : '-'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-[130px] truncate" title={p.driver}>
                      {p.driver || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1.5 opacity-90 group-hover:opacity-100">
                        <button
                          onClick={() => onDuplicate(p)}
                          title="Copy / Duplicate Row"
                          className="p-1.5 bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white rounded-lg transition shadow-sm"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onEdit(p)}
                          title="Edit Permit"
                          className="p-1.5 bg-slate-800 hover:bg-emerald-600 text-slate-300 hover:text-white rounded-lg transition shadow-sm"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDelete(p.id)}
                          title="Delete Permit"
                          className="p-1.5 bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white rounded-lg transition shadow-sm"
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

      <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <div>Showing <span className="font-bold text-white">{filteredPermits.length}</span> of <span className="font-bold text-white">{permits.length}</span> records</div>
        <div className="text-[11px] text-slate-500 font-mono">Database: transportPermits (Firebase)</div>
      </div>
    </div>
  );
};
