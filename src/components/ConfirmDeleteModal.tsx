import React from 'react';
import { TransportPermit } from '../types/permit';
import { Trash2, AlertTriangle, X } from 'lucide-react';

interface ConfirmDeleteModalProps {
  permit: TransportPermit | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  permit,
  isDeleting,
  onCancel,
  onConfirm
}) => {
  if (!permit) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-5 py-4 bg-red-50/70 border-b border-red-100">
          <div className="flex items-center space-x-2 text-red-700 font-semibold text-sm">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span>Delete Permit Record</span>
          </div>
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to permanently delete permit{' '}
            <span className="font-mono font-bold text-slate-900">{permit.id}</span>?
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Truck No:</span>
              <span className="font-semibold text-slate-800">{permit.truckNo || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Consignee:</span>
              <span className="font-medium text-slate-800 truncate max-w-[180px]">{permit.consignee || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Permit No:</span>
              <span className="font-mono text-slate-700">{permit.transportPermitNo || 'Payment pending'}</span>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              disabled={isDeleting}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(permit.id)}
              disabled={isDeleting}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center space-x-1.5 disabled:opacity-60"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isDeleting ? 'Deleting...' : 'Delete Permit'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
