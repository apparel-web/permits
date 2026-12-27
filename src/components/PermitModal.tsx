import React, { useState, useEffect } from 'react';
import { TransportPermit } from '../types/permit';
import { calculateDeliveryDate, calculateAmountForCountry } from '../services/permitService';
import { X, Save, Truck, Calendar, DollarSign, Building } from 'lucide-react';

interface PermitModalProps {
  isOpen: boolean;
  isEditing: boolean;
  initialData: TransportPermit | null;
  onClose: () => void;
  onSave: (permit: TransportPermit, isEditing: boolean) => void;
  nextId: string;
}

export const PermitModal: React.FC<PermitModalProps> = ({
  isOpen,
  isEditing,
  initialData,
  onClose,
  onSave,
  nextId
}) => {
  const [formData, setFormData] = useState<TransportPermit>({
    id: nextId,
    shipperTradeLicNo: '',
    consignee: '',
    consigneeCRNo: '',
    invoiceQty: '',
    cartons: '',
    pallets: '',
    netWtKgs: '',
    grossWtKgs: '',
    invoiceAmount: '',
    currency: 'AED',
    itemDescription: '',
    truckNo: '',
    registeredCountry: 'UAE',
    regdCity: 'Dubai',
    ownerIndividualCo: 'Company',
    ownerName: '',
    ownerIdCrUserId: '',
    password: '',
    ownerEmailId: '',
    ownerMobileNo: '',
    vocExpiryDate: 'N/A',
    driver: '',
    permitApplyDate: new Date().toLocaleDateString('en-GB'),
    permitIssueDate: new Date().toLocaleDateString('en-GB'),
    deliveryDate: '',
    transportPermitNo: '',
    amtPaidInOMR: '70.000',
    remarks: 'Valid'
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        id: nextId,
        shipperTradeLicNo: '63911',
        consignee: '',
        consigneeCRNo: '',
        invoiceQty: '',
        cartons: '',
        pallets: '',
        netWtKgs: '',
        grossWtKgs: '',
        invoiceAmount: '',
        currency: 'AED',
        itemDescription: 'Accessories, Garments & Footwear',
        truckNo: '',
        registeredCountry: 'UAE',
        regdCity: 'Dubai',
        ownerIndividualCo: 'Company',
        ownerName: '',
        ownerIdCrUserId: '',
        password: '***',
        ownerEmailId: 'N/A',
        ownerMobileNo: 'N/A',
        vocExpiryDate: 'N/A',
        driver: '',
        permitApplyDate: new Date().toLocaleDateString('en-GB'),
        permitIssueDate: new Date().toLocaleDateString('en-GB'),
        deliveryDate: calculateDeliveryDate(new Date().toLocaleDateString('en-GB')),
        transportPermitNo: '',
        amtPaidInOMR: '70.000',
        remarks: 'Payment pending'
      });
    }
  }, [initialData, nextId, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };

      // Auto-calculate delivery / expiry date if permitIssueDate changes
      if (name === 'permitIssueDate') {
        updated.deliveryDate = calculateDeliveryDate(value);
      }

      // Auto-calculate amount if registeredCountry changes
      if (name === 'registeredCountry') {
        updated.amtPaidInOMR = calculateAmountForCountry(value);
      }

      // Auto-set remarks if transportPermitNo is changed
      if (name === 'transportPermitNo') {
        if (!value.trim()) {
          updated.remarks = 'Payment pending';
        } else if (prev.remarks === 'Payment pending') {
          updated.remarks = 'Valid';
        }
      }

      return updated;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData, isEditing);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-8">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800/90 border-b border-slate-700">
          <div className="flex items-center space-x-2 text-white font-semibold">
            <Truck className="w-5 h-5 text-blue-400" />
            <span>{isEditing ? `Edit Permit (${formData.id})` : `Add New Permit (${formData.id})`}</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Section 1: Transport & Permit Dates */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4" /> Permit & Expiry Details (Auto-calculated Expiry & OMR Fees)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Unique Tracking ID</label>
                <input
                  type="text"
                  name="id"
                  value={formData.id}
                  onChange={handleChange}
                  required
                  readOnly={isEditing}
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs font-mono read-only:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Transport Permit No.</label>
                <input
                  type="text"
                  name="transportPermitNo"
                  value={formData.transportPermitNo}
                  onChange={handleChange}
                  placeholder="Leave empty for 'Payment pending'"
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Amt. Paid In OMR (Rule)</label>
                <input
                  type="text"
                  name="amtPaidInOMR"
                  value={formData.amtPaidInOMR}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs font-bold text-emerald-400"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">Oman: 0.400 OMR | Other: 70.000 OMR</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Permit Issue Date</label>
                <input
                  type="text"
                  name="permitIssueDate"
                  value={formData.permitIssueDate}
                  onChange={handleChange}
                  placeholder="DD/MM/YYYY"
                  required
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Delivery / Expiry Date (+4 days)</label>
                <input
                  type="text"
                  name="deliveryDate"
                  value={formData.deliveryDate}
                  onChange={handleChange}
                  placeholder="DD/MM/YYYY"
                  required
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-amber-300 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Permit Apply Date</label>
                <input
                  type="text"
                  name="permitApplyDate"
                  value={formData.permitApplyDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Truck & Country Info */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="text-xs font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="w-4 h-4" /> Vehicle & Country
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Truck No.</label>
                <input
                  type="text"
                  name="truckNo"
                  value={formData.truckNo}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Registered Country</label>
                <select
                  name="registeredCountry"
                  value={formData.registeredCountry}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs"
                >
                  <option value="UAE">UAE</option>
                  <option value="OMAN">OMAN</option>
                  <option value="KSA">KSA</option>
                  <option value="QATAR">QATAR</option>
                  <option value="BAHRAIN">BAHRAIN</option>
                  <option value="KUWAIT">KUWAIT</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Regd. City</label>
                <input
                  type="text"
                  name="regdCity"
                  value={formData.regdCity}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Driver</label>
                <input
                  type="text"
                  name="driver"
                  value={formData.driver}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Shipper & Consignee */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="text-xs font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <Building className="w-4 h-4" /> Shipper & Consignee
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Shipper Trade Lic No.</label>
                <input
                  type="text"
                  name="shipperTradeLicNo"
                  value={formData.shipperTradeLicNo}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Consignee</label>
                <input
                  type="text"
                  name="consignee"
                  value={formData.consignee}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Consignee CR No.</label>
                <input
                  type="text"
                  name="consigneeCRNo"
                  value={formData.consigneeCRNo}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Item Description</label>
                <input
                  type="text"
                  name="itemDescription"
                  value={formData.itemDescription}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Cargo & Invoice Details */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="text-xs font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-4 h-4" /> Cargo & Invoice
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">Invoice Qty</label>
                <input type="text" name="invoiceQty" value={formData.invoiceQty} onChange={handleChange} className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">Cartons</label>
                <input type="text" name="cartons" value={formData.cartons} onChange={handleChange} className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">Pallets</label>
                <input type="text" name="pallets" value={formData.pallets} onChange={handleChange} className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">Net Wt. (Kgs)</label>
                <input type="text" name="netWtKgs" value={formData.netWtKgs} onChange={handleChange} className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">Gross Wt (Kgs)</label>
                <input type="text" name="grossWtKgs" value={formData.grossWtKgs} onChange={handleChange} className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">Currency</label>
                <select name="currency" value={formData.currency} onChange={handleChange} className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs">
                  <option value="AED">AED</option>
                  <option value="OMR">OMR</option>
                  <option value="USD">USD</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Invoice Amount</label>
                <input type="text" name="invoiceAmount" value={formData.invoiceAmount} onChange={handleChange} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Remarks</label>
                <input type="text" name="remarks" value={formData.remarks} onChange={handleChange} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs font-medium text-amber-300" />
              </div>
            </div>
          </div>

          {/* Section 5: Owner Details */}
          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Owner Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Owner Name</label>
                <input type="text" name="ownerName" value={formData.ownerName} onChange={handleChange} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Owner Email ID</label>
                <input type="text" name="ownerEmailId" value={formData.ownerEmailId} onChange={handleChange} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Owner Mobile No.</label>
                <input type="text" name="ownerMobileNo" value={formData.ownerMobileNo} onChange={handleChange} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs" />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-blue-600/30 transition flex items-center space-x-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{isEditing ? 'Update Permit' : 'Save Permit'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
