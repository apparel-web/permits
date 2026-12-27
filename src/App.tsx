import { useState, useEffect } from 'react';
import { TransportPermit, UserSession } from './types/permit';
import { fetchPermits, savePermit, deletePermit, generateNextId } from './services/permitService';
import { Login } from './components/Login';
import { Navbar } from './components/Navbar';
import { StatsCards } from './components/StatsCards';
import { PermitTable } from './components/PermitTable';
import { PermitModal } from './components/PermitModal';
import { ExportImportModal } from './components/ExportImportModal';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState<UserSession>(() => {
    const saved = localStorage.getItem('transport_session');
    if (saved) {
      try { return JSON.parse(saved); } catch { return { username: '', role: 'user', isAuthenticated: false }; }
    }
    return { username: 'admin', role: 'admin', isAuthenticated: true }; // Default to authenticated for quick usability as requested
  });

  const [permits, setPermits] = useState<TransportPermit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPermit, setCurrentPermit] = useState<TransportPermit | null>(null);
  const [isExportImportOpen, setIsExportImportOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const data = await fetchPermits();
    setPermits(data);
    setIsLoading(false);
  };

  const handleLogin = (newSession: UserSession) => {
    setSession(newSession);
    localStorage.setItem('transport_session', JSON.stringify(newSession));
  };

  const handleLogout = () => {
    const loggedOut: UserSession = { username: '', role: 'user', isAuthenticated: false };
    setSession(loggedOut);
    localStorage.removeItem('transport_session');
  };

  const handleSavePermit = async (permit: TransportPermit, editing: boolean) => {
    await savePermit(permit, editing);
    await loadData();
  };

  const handleDeletePermit = async (id: string) => {
    if (window.confirm(`Are you sure you want to delete permit ${id}?`)) {
      await deletePermit(id);
      await loadData();
    }
  };

  const handleDuplicatePermit = (permit: TransportPermit) => {
    const nextId = generateNextId(permits);
    const duplicated: TransportPermit = {
      ...permit,
      id: nextId,
      transportPermitNo: '', // clear permit number for new duplicate
      remarks: 'Payment pending',
      createdAt: new Date().toISOString()
    };
    setCurrentPermit(duplicated);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setCurrentPermit(null);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (permit: TransportPermit) => {
    setCurrentPermit(permit);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleImport = async (importedList: TransportPermit[]) => {
    for (const item of importedList) {
      await savePermit(item, false);
    }
    await loadData();
  };

  if (!session.isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <Navbar
        session={session}
        onLogout={handleLogout}
        onOpenExportImport={() => setIsExportImportOpen(true)}
        onAddNew={handleOpenAdd}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <p className="text-sm text-slate-400">Connecting to Firebase Firestore (transportPermits)...</p>
          </div>
        ) : (
          <>
            <StatsCards
              permits={permits}
              selectedFilter={selectedFilter}
              onSelectFilter={setSelectedFilter}
            />

            <PermitTable
              permits={permits}
              onEdit={handleOpenEdit}
              onDelete={handleDeletePermit}
              onDuplicate={handleDuplicatePermit}
              selectedFilter={selectedFilter}
              onSelectFilter={setSelectedFilter}
            />
          </>
        )}
      </main>

      <PermitModal
        isOpen={isModalOpen}
        isEditing={isEditing}
        initialData={currentPermit}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSavePermit}
        nextId={generateNextId(permits)}
      />

      <ExportImportModal
        isOpen={isExportImportOpen}
        permits={permits}
        onClose={() => setIsExportImportOpen(false)}
        onImport={handleImport}
      />
    </div>
  );
}
