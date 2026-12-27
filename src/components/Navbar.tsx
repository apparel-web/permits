import React from 'react';
import { Truck, LogOut, Shield, DownloadCloud, Database, Plus, LayoutDashboard, List } from 'lucide-react';
import { UserSession } from '../types/permit';

interface NavbarProps {
  session: UserSession;
  activeView: 'dashboard' | 'permits';
  onChangeView: (view: 'dashboard' | 'permits') => void;
  onLogout: () => void;
  onOpenExportImport: () => void;
  onAddNew: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  session,
  activeView,
  onChangeView,
  onLogout,
  onOpenExportImport,
  onAddNew
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onChangeView('dashboard')}
            className="p-2.5 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition"
          >
            <Truck className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">Transport Permits</span>
              <span className="hidden lg:inline-flex px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full items-center gap-1">
                <Database className="w-2.5 h-2.5" /> Firebase Firestore
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Database: <span className="font-mono text-slate-700">transportPermits</span></p>
          </div>
        </div>

        {/* Desktop Navigation Tabs */}
        <nav className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => onChangeView('dashboard')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeView === 'dashboard'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => onChangeView('permits')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeView === 'permits'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Permit List</span>
          </button>
        </nav>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={onOpenExportImport}
            className="hidden sm:flex items-center space-x-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-xl border border-slate-200 transition shadow-sm"
          >
            <DownloadCloud className="w-4 h-4 text-blue-600" />
            <span>Import / Export</span>
          </button>

          <button
            onClick={onAddNew}
            className="hidden sm:flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-blue-600/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Permit</span>
          </button>

          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

          <div className="flex items-center space-x-2 pl-1">
            <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-xs">
              <Shield className="w-4 h-4 text-blue-600" />
            </div>
            <div className="hidden xl:block text-left">
              <div className="text-xs font-semibold text-slate-900">{session.username}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">{session.role}</div>
            </div>
            <button
              onClick={onLogout}
              title="Logout"
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
