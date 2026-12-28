import React from 'react';
import { TransportPermit } from '../types/permit';
import { getPermitStatus } from '../services/permitService';
import { FileText, FilePlus2, CheckCircle2, AlertTriangle, Clock, Wallet, ShieldCheck } from 'lucide-react';

interface StatsCardsProps {
  permits: TransportPermit[];
  selectedFilter: string;
  onSelectFilter: (filter: string) => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ permits, selectedFilter, onSelectFilter }) => {
  const total = permits.length;
  let needToApplyCount = 0;
  let validCount = 0;
  let expiringSoonCount = 0;
  let expiredCount = 0;
  let pendingPaymentCount = 0;

  permits.forEach((p) => {
    const { status } = getPermitStatus(p.deliveryDate, p.permitIssueDate, p.transportPermitNo);
    if (status === 'Need to Apply') needToApplyCount++;
    else if (status === 'Valid') validCount++;
    else if (status === 'Expiring Soon') expiringSoonCount++;
    else if (status === 'Expired') expiredCount++;
    else if (status === 'Pending Payment') pendingPaymentCount++;
  });

  const tillValidCount = validCount + expiringSoonCount;

  const cards = [
    { label: 'Total Permits', count: total, filter: 'all', icon: FileText, color: 'text-blue-600 bg-blue-50 border-blue-200' },
    { label: 'Need to Apply', count: needToApplyCount, filter: 'Need to Apply', icon: FilePlus2, color: 'text-sky-600 bg-sky-50 border-sky-200' },
    { label: 'Payment Pending', count: pendingPaymentCount, filter: 'Payment Pending', icon: Wallet, color: 'text-purple-600 bg-purple-50 border-purple-200' },
    { label: 'Till Valid', count: tillValidCount, filter: 'Till Valid', icon: ShieldCheck, color: 'text-teal-600 bg-teal-50 border-teal-200' },
    { label: 'Valid Permits', count: validCount, filter: 'Valid', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    { label: 'Expiring Soon (1d)', count: expiringSoonCount, filter: 'Expiring Soon', icon: Clock, color: 'text-amber-600 bg-amber-50 border-amber-200' },
    { label: 'Expired (Alert)', count: expiredCount, filter: 'Expired', icon: AlertTriangle, color: 'text-red-600 bg-red-50 border-red-200' }
  ];

  return (
    <div className="hidden sm:grid sm:grid-cols-4 xl:grid-cols-7 gap-2.5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = selectedFilter === card.filter;
        return (
          <div
            key={card.label}
            onClick={() => onSelectFilter(card.filter)}
            className={`p-4 rounded-2xl border cursor-pointer transition-all bg-white hover:border-slate-300 hover:shadow-md ${
              isSelected ? 'ring-2 ring-blue-500 border-blue-500 bg-blue-50/40 shadow-lg scale-[1.01]' : 'border-slate-200/80 shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">{card.label}</span>
              <div className={`p-2 rounded-xl border ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">{card.count}</span>
              <span className="text-[10px] text-slate-400 font-medium">Filter view</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
