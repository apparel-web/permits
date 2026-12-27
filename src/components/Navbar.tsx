import React from 'react';
import { Truck, LogOut, Shield, DownloadCloud, Database, Plus } from 'lucide-react';
import { UserSession } from '../types/permit';

interface NavbarProps {
  session: UserSession;
  onLogout: () => void;
  onOpenExportImport: () => void;
  onAddNew: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  session,
  onLogout,
  onOpenExportImport,
  onAddNew
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl text-white shadow-md shadow-blue-600/30">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-white text-sm sm:text-base tracking-tight">Transport Permits Manager</span>
              <span className="hidden sm:inline-flex px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full items-center gap-1">
                <Database className="w-2.5 h-2.5" /> Firebase Firestore
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Collection: <span className="font-mono text-slate-300">transportPermits</span></p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={onOpenExportImport}
            className="hidden sm:flex items-center space-x-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 transition shadow-sm"
          >
            <DownloadCloud className="w-4 h-4 text-blue-400" />
            <span>Import / Export</span>
          </button>

          <button
            onClick={onAddNew}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-blue-600/30 transition flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Permit</span>
          </button>

          <div className="h-6 w-px bg-slate-800 mx-1 hidden sm:block"></div>

          <div className="flex items-center space-x-2.5 pl-1">
            <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-bold text-xs">
              <Shield className="w-4 h-4 text-blue-400" />
            </div>
            <div className="hidden lg:block text-left">
              <div className="text-xs font-semibold text-white">{session.username}</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">{session.role}</div>
            </div>
            <button
              onClick={onLogout}
              title="Logout"
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-xl transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
