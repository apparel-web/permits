import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { TransportPermit } from '../types/permit';
import { getPermitStatus } from '../services/permitService';
import {
  X,
  Printer,
  Edit3,
  Truck,
  Calendar,
  Building,
  Package,
  UserCheck,
  MessageSquare,
  QrCode,
  CheckCircle,
  AlertCircle,
  Clock,
  Wallet,
  FilePlus2
} from 'lucide-react';

interface PermitReportModalProps {
  permit: TransportPermit | null;
  onClose: () => void;
  onEdit: (permit: TransportPermit) => void;
}

export const PermitReportModal: React.FC<PermitReportModalProps> = ({
  permit,
  onClose,
  onEdit
}) => {
  if (!permit) return null;

  const statusInfo = getPermitStatus(permit.deliveryDate, permit.permitIssueDate, permit.transportPermitNo);

  // Exact QR payload shown when scanned
  const qrPayload = [
    `Permit No: ${permit.transportPermitNo || permit.id}`,
    `Truck No: ${permit.truckNo || 'N/A'}`,
    `Driver: ${permit.driver || 'N/A'}`,
    `Invoice No: ${permit.invoiceNumber || 'N/A'}`
  ].join('\n');

  const InfoRow = ({ label, value, mono = false }: { label: string; value?: string; mono?: boolean }) => (
    <div className="bg-slate-50/70 border border-slate-100 rounded-xl px-3 py-2">
      <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">{label}</div>
      <div className={`text-xs font-semibold text-slate-800 mt-0.5 break-words ${mono ? 'font-mono' : ''}`}>
        {value && value.trim() ? value : '-'}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[90vh]">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 shrink-0 print:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 bg-blue-600 rounded-xl text-white shrink-0">
              <QrCode className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 truncate">
                Permit Full Report — {permit.transportPermitNo || permit.id}
              </h2>
              <p className="text-[11px] text-slate-500">Tracking ID: {permit.id}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Report Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Top QR & Key Summary Card */}
          <div className="bg-gradient-to-br from-slate-50 to-blue-50/50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-5">
            {/* QR Code Block */}
            <div className="flex flex-col items-center bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm shrink-0">
              <QRCodeSVG value={qrPayload} size={136} level="M" includeMargin={false} />
              <span className="mt-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Scan Permit QR
              </span>
            </div>

            {/* Key Identification & Scanned Fields */}
            <div className="flex-1 w-full space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-base text-blue-700">{permit.id}</span>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 border ${statusInfo.colorClass}`}
                  >
                    {statusInfo.status === 'Expired' && <AlertCircle className="w-3.5 h-3.5 text-red-600" />}
                    {statusInfo.status === 'Expiring Soon' && <Clock className="w-3.5 h-3.5 text-amber-600" />}
                    {statusInfo.status === 'Need to Apply' && <FilePlus2 className="w-3.5 h-3.5 text-sky-600" />}
                    {statusInfo.status === 'Pending Payment' && <Wallet className="w-3.5 h-3.5 text-purple-600" />}
                    {statusInfo.status === 'Valid' && <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />}
                    {statusInfo.label}
                  </span>
                </div>
                <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-700">
                  {permit.amtPaidInOMR || '0.000'} OMR
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="bg-white border border-slate-200 rounded-xl px-3 py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Permit / Ticket No.</div>
                  <div className="text-xs font-mono font-bold text-slate-900 mt-0.5">
                    {permit.transportPermitNo || 'Not Assigned'}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl px-3 py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Truck Number & Code</div>
                  <div className="text-xs font-mono font-bold text-slate-900 mt-0.5">
                    {permit.truckNo || '-'}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl px-3 py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Driver Full Name</div>
                  <div className="text-xs font-semibold text-slate-900 mt-0.5">
                    {permit.driver || '-'}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl px-3 py-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">Invoice Number</div>
                  <div className="text-xs font-mono font-bold text-slate-900 mt-0.5">
                    {permit.invoiceNumber || '-'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 1: Permit Dates */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4" /> Tracking & Dates
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <InfoRow label="Permit Apply Date" value={permit.permitApplyDate} mono />
              <InfoRow label="Payment / Issue Date" value={permit.permitIssueDate || 'Pending Payment'} mono />
              <InfoRow label="Delivery / Expiry Date" value={permit.deliveryDate || 'Pending Payment'} mono />
            </div>
          </div>

          {/* Section 2: Vehicle & Driver */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="w-4 h-4" /> Vehicle & Driver
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <InfoRow label="Truck No" value={permit.truckNo} mono />
              <InfoRow label="Registered Country" value={permit.registeredCountry} />
              <InfoRow label="Registered City" value={permit.regdCity} />
              <InfoRow label="Driver Full Name" value={permit.driver} />
            </div>
          </div>

          {/* Section 3: Shipper & Consignee */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <Building className="w-4 h-4" /> Shipper & Consignee
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <InfoRow label="Shipper / Supplier Name" value={permit.shipperName} />
              <InfoRow label="Shipper Trade Lic No." value={permit.shipperTradeLicNo} mono />
              <InfoRow label="Consignee Name" value={permit.consignee} />
              <InfoRow label="Consignee CR No." value={permit.consigneeCRNo} mono />
            </div>
          </div>

          {/* Section 4: Cargo & Invoice Details */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <Package className="w-4 h-4" /> Cargo & Invoice Details
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <InfoRow label="BOE Type" value={permit.boeType} />
              <InfoRow label="Collection Date" value={permit.collectionDate} mono />
              <InfoRow label="Invoice Number" value={permit.invoiceNumber} mono />
              <InfoRow label="Invoice Qty" value={permit.invoiceQty} />
              <InfoRow label="Cartons" value={permit.cartons} />
              <InfoRow label="Pallets" value={permit.pallets} />
              <InfoRow label="Net Wt. (Kgs)" value={permit.netWtKgs} />
              <InfoRow label="Gross Wt (Kgs)" value={permit.grossWtKgs} />
              <InfoRow
                label="Invoice Amount"
                value={permit.invoiceAmount ? `${permit.invoiceAmount} ${permit.currency || ''}`.trim() : '-'}
              />
            </div>
            <InfoRow label="Item Description" value={permit.itemDescription} />
          </div>

          {/* Section 5: Owner & Portal Login */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" /> Owner & Portal Login Details
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <InfoRow label="Owner Individual / Co." value={permit.ownerIndividualCo} />
              <InfoRow label="Owner Name" value={permit.ownerName} />
              <InfoRow label="Owner ID / CR / User ID" value={permit.ownerIdCrUserId} mono />
              <InfoRow label="Portal Password" value={permit.password} mono />
              <InfoRow label="Owner Email ID" value={permit.ownerEmailId} />
              <InfoRow label="Owner Mobile No." value={permit.ownerMobileNo} mono />
              <InfoRow label="VOC Expiry Date" value={permit.vocExpiryDate || 'N/A'} mono />
            </div>
          </div>

          {/* Section 6: Overall Remarks */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4" /> Overall Remarks
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-700">
              {permit.remarks?.trim() || 'No remarks'}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const target = permit;
                onClose();
                onEdit(target);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
