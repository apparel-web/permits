import React from 'react';
import { LayoutDashboard, List, PlusCircle, DownloadCloud } from 'lucide-react';

interface MobileBottomNavProps {
  onAddNew: () => void;
  onOpenExportImport: () => void;
  activeView: 'dashboard' | 'permits';
  onChangeView: (view: 'dashboard' | 'permits') => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  onAddNew,
  onOpenExportImport,
  activeView,
  onChangeView
}) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-slate-200 z-40 px-2 py-2 flex items-center justify-around shadow-2xl">
      <button
        onClick={() => onChangeView('dashboard')}
        className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-xl transition ${
          activeView === 'dashboard' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <LayoutDashboard className="w-5 h-5" />
        <span className="text-[10px]">Dashboard</span>
      </button>

      <button
        onClick={() => onChangeView('permits')}
        className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-xl transition ${
          activeView === 'permits' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <List className="w-5 h-5" />
        <span className="text-[10px]">Permit List</span>
      </button>

      <button
        onClick={onAddNew}
        className="flex flex-col items-center space-y-1 py-1 px-2 text-blue-600 font-bold hover:scale-105 transition"
      >
        <div className="p-2 bg-blue-600 text-white rounded-full shadow-lg shadow-blue-600/30 -mt-5 border-4 border-white">
          <PlusCircle className="w-6 h-6" />
        </div>
        <span className="text-[10px] text-blue-600">Add New</span>
      </button>

      <button
        onClick={onOpenExportImport}
        className="flex flex-col items-center space-y-1 py-1 px-3 text-slate-500 hover:text-slate-800 transition"
      >
        <DownloadCloud className="w-5 h-5" />
        <span className="text-[10px]">Export/Import</span>
      </button>
    </div>
  );
};
