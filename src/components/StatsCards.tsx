import React from 'react';
import { TransportPermit } from '../types/permit';
import { getPermitStatus } from '../services/permitService';
import { FileText, CheckCircle2, AlertTriangle, Clock, Globe } from 'lucide-react';

interface StatsCardsProps {
  permits: TransportPermit[];
  selectedFilter: string;
  onSelectFilter: (filter: string) => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ permits, selectedFilter, onSelectFilter }) => {
  let total = permits.length;
  let validCount = 0;
  let expiringSoonCount = 0;
  let expiredCount = 0;
  let pendingPaymentCount = 0;

  permits.forEach(p => {
    const { status } = getPermitStatus(p.deliveryDate);
    if (status === 'Valid') validCount++;
    else if (status === 'Expiring Soon') expiringSoonCount++;
    else if (status === 'Expired') expiredCount++;

    if (!p.transportPermitNo || p.remarks?.toLowerCase().includes('pending')) {
      pendingPaymentCount++;
    }
  });

  const cards = [
    { label: 'Total Permits', count: total, filter: 'all', icon: FileText, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { label: 'Valid Permits', count: validCount, filter: 'Valid', icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Expiring Soon', count: expiringSoonCount, filter: 'Expiring Soon', icon: Clock, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { label: 'Expired (Alert)', count: expiredCount, filter: 'Expired', icon: AlertTriangle, color: 'text-red-400 bg-red-500/10 border-red-500/20' },
    { label: 'Payment Pending', count: pendingPaymentCount, filter: 'Payment Pending', icon: Globe, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        const isSelected = selectedFilter === card.filter;
        return (
          <div
            key={idx}
            onClick={() => onSelectFilter(card.filter)}
            className={`p-4 rounded-2xl border cursor-pointer transition-all bg-slate-900/80 backdrop-blur-md hover:border-slate-600 hover:shadow-lg ${
              isSelected ? 'ring-2 ring-blue-500 border-blue-500 bg-slate-800/90 shadow-xl scale-[1.02]' : 'border-slate-800/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{card.label}</span>
              <div className={`p-2 rounded-xl border ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-white tracking-tight">{card.count}</span>
              <span className="text-[10px] text-slate-500 font-medium">Filter view</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
