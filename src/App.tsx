import { useState, useEffect } from 'react';
import { TransportPermit, UserSession } from './types/permit';
import {
  fetchPermits,
  savePermit,
  deletePermit,
  generateNextId,
  formatDateDDMMYYYY,
  calculateDeliveryDate,
  fromInputDate
} from './services/permitService';
import { Login } from './components/Login';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { StatsCards } from './components/StatsCards';
import { PermitTable } from './components/PermitTable';
import { PermitModal } from './components/PermitModal';
import { PermitReportModal } from './components/PermitReportModal';
import { ExportImportModal } from './components/ExportImportModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState<UserSession>(() => {
    const saved = localStorage.getItem('transport_session');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { username: '', role: 'user', isAuthenticated: false };
      }
    }
    return { username: '', role: 'user', isAuthenticated: false };
  });

  const [permits, setPermits] = useState<TransportPermit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<'dashboard' | 'permits'>('dashboard');
  const [selectedFilter, setSelectedFilter] = useState('all');

  // Modal & toast states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPermit, setCurrentPermit] = useState<TransportPermit | null>(null);
  const [reportPermit, setReportPermit] = useState<TransportPermit | null>(null);
  const [isExportImportOpen, setIsExportImportOpen] = useState(false);
  const [permitToDelete, setPermitToDelete] = useState<TransportPermit | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  useEffect(() => {
    if (session.isAuthenticated) {
      loadData();
    }
  }, [session.isAuthenticated]);

  const loadData = async () => {
    setIsLoading(true);
    const data = await fetchPermits();
    setPermits(data);
    setIsLoading(false);
  };

  const handleLogin = (newSession: UserSession) => {
    setSession(newSession);
    localStorage.setItem('transport_session', JSON.stringify(newSession));
    setActiveView('dashboard');
  };

  const handleLogout = () => {
    const loggedOut: UserSession = { username: '', role: 'user', isAuthenticated: false };
    setSession(loggedOut);
    localStorage.removeItem('transport_session');
  };

  const handleSavePermit = async (permit: TransportPermit, editing: boolean) => {
    await savePermit(permit, editing);
    await loadData();
    showToast(editing ? `Updated permit ${permit.id}` : `Saved permit ${permit.id}`);
  };

  const handleConfirmDelete = async (id: string) => {
    setIsDeleting(true);
    await deletePermit(id);
    setPermits((prev) => prev.filter((p) => p.id !== id));
    setIsDeleting(false);
    setPermitToDelete(null);
    showToast(`Deleted permit ${id}`);
  };

  const handleDuplicatePermit = (permit: TransportPermit) => {
    const nextId = generateNextId(permits);
    const todayFormatted = formatDateDDMMYYYY(new Date());
    const duplicated: TransportPermit = {
      ...permit,
      id: nextId,
      boeType: permit.boeType || 'Import',
      collectionDate: todayFormatted,
      permitApplyDate: todayFormatted,
      permitIssueDate: '',
      deliveryDate: '',
      transportPermitNo: '',
      remarks: 'Awaiting for truck to cross Oman border',
      createdAt: new Date().toISOString()
    };
    setCurrentPermit(duplicated);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleQuickAddPermitNo = async (id: string, permitNo: string, issueDateInput?: string) => {
    const existing = permits.find((p) => p.id === id);
    if (!existing) return;
    const finalPermitNo = permitNo.trim() || existing.transportPermitNo || '';

    const hasNewPaymentDate = Boolean(issueDateInput && issueDateInput.trim());
    const issueFormatted = hasNewPaymentDate
      ? fromInputDate(issueDateInput!)
      : existing.permitIssueDate || '';
    const deliveryFormatted = hasNewPaymentDate
      ? calculateDeliveryDate(issueFormatted)
      : existing.deliveryDate || '';

    const updated: TransportPermit = {
      ...existing,
      transportPermitNo: finalPermitNo,
      permitIssueDate: issueFormatted,
      deliveryDate: deliveryFormatted,
      remarks: existing.remarks || ''
    };
    const saved = await savePermit(updated, true);
    setPermits((prev) => prev.map((p) => (p.id === id ? saved : p)));
    if (hasNewPaymentDate) {
      showToast(`Payment date ${issueFormatted} saved for ${id}`);
    } else {
      showToast(`Ticket #${finalPermitNo} saved — moved to Payment Pending`);
    }
  };

  const handleCopyRowText = async (p: TransportPermit) => {
    const rowValues = [
      p.id,
      p.shipperName || '',
      p.shipperTradeLicNo,
      p.consignee,
      p.consigneeCRNo,
      p.boeType || '',
      p.collectionDate || '',
      p.invoiceNumber || '',
      p.invoiceQty,
      p.cartons,
      p.pallets,
      p.netWtKgs,
      p.grossWtKgs,
      p.invoiceAmount,
      p.currency,
      p.itemDescription,
      p.truckNo,
      p.registeredCountry,
      p.regdCity,
      p.ownerIndividualCo,
      p.ownerName,
      p.ownerIdCrUserId,
      p.password,
      p.ownerEmailId,
      p.ownerMobileNo,
      p.vocExpiryDate,
      p.driver,
      p.permitApplyDate,
      p.permitIssueDate,
      p.deliveryDate,
      p.transportPermitNo || 'Payment pending',
      p.amtPaidInOMR,
      p.remarks
    ].join('\t');

    try {
      await navigator.clipboard.writeText(rowValues);
      showToast(`Copied row ${p.id} to clipboard`);
    } catch {
      showToast(`Row ${p.id} ready — click Copy icon to duplicate`);
    }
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
    showToast(`Imported ${importedList.length} permits`);
  };

  const handleNavigateToPermits = (filter = 'all') => {
    setSelectedFilter(filter);
    setActiveView('permits');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!session.isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white pb-16 md:pb-0">
      <Navbar
        session={session}
        activeView={activeView}
        onChangeView={(view) => {
          setActiveView(view);
          if (view === 'dashboard') setSelectedFilter('all');
        }}
        onLogout={handleLogout}
        onOpenExportImport={() => setIsExportImportOpen(true)}
        onAddNew={handleOpenAdd}
      />

      {toastMsg && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="text-sm text-slate-500">Connecting to Firebase Firestore (transportPermits)...</p>
          </div>
        ) : activeView === 'dashboard' ? (
          <Dashboard
            permits={permits}
            onNavigateToPermits={handleNavigateToPermits}
            onAddNew={handleOpenAdd}
            onQuickAddPermitNo={handleQuickAddPermitNo}
            onDuplicate={handleDuplicatePermit}
            onViewReport={(permit) => setReportPermit(permit)}
          />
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
              onRequestDelete={(permit) => setPermitToDelete(permit)}
              onDuplicate={handleDuplicatePermit}
              onQuickAddPermitNo={handleQuickAddPermitNo}
              onCopyRowText={handleCopyRowText}
              onViewReport={(permit) => setReportPermit(permit)}
              selectedFilter={selectedFilter}
              onSelectFilter={setSelectedFilter}
            />
          </>
        )}
      </main>

      <MobileBottomNav
        onAddNew={handleOpenAdd}
        onOpenExportImport={() => setIsExportImportOpen(true)}
        activeView={activeView}
        onChangeView={(view) => {
          setActiveView(view);
          if (view === 'dashboard') setSelectedFilter('all');
        }}
      />

      <PermitModal
        isOpen={isModalOpen}
        isEditing={isEditing}
        initialData={currentPermit}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSavePermit}
        nextId={generateNextId(permits)}
      />

      <PermitReportModal
        permit={reportPermit}
        onClose={() => setReportPermit(null)}
        onEdit={handleOpenEdit}
      />

      <ConfirmDeleteModal
        permit={permitToDelete}
        isDeleting={isDeleting}
        onCancel={() => setPermitToDelete(null)}
        onConfirm={handleConfirmDelete}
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
