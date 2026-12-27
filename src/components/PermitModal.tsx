import React, { useState, useEffect } from 'react';
import { TransportPermit } from '../types/permit';
import {
  calculateDeliveryDate,
  calculateAmountForCountry,
  formatDateDDMMYYYY,
  toInputDate,
  fromInputDate
} from '../services/permitService';
import { SHIPPER_MASTER_LIST, CONSIGNEE_MASTER_LIST } from '../data/masterData';
import {
  X,
  Save,
  Truck,
  Calendar,
  Package,
  Building,
  UserCheck,
  Lock,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertCircle
} from 'lucide-react';

interface PermitModalProps {
  isOpen: boolean;
  isEditing: boolean;
  initialData: TransportPermit | null;
  onClose: () => void;
  onSave: (permit: TransportPermit, isEditing: boolean) => void;
  nextId: string;
}

const STEPS = [
  { id: 1, title: 'Dates & ID', shortTitle: 'Dates', icon: Calendar },
  { id: 2, title: 'Vehicle & Driver', shortTitle: 'Vehicle', icon: Truck },
  { id: 3, title: 'Shipper & Consignee', shortTitle: 'Parties', icon: Building },
  { id: 4, title: 'Cargo & Invoice', shortTitle: 'Cargo', icon: Package },
  { id: 5, title: 'Owner & Remarks', shortTitle: 'Owner', icon: UserCheck }
] as const;

const DEFAULT_REMARK = 'Awaiting for truck to cross Oman border';

const REMARK_PRESETS = [
  'Awaiting for truck to cross Oman border',
  'Pending Approval',
  'Permit Cancelled',
  'Urgent Delivery',
  'Waiting for Driver Docs'
];

const sanitizeDecimal = (val: string): string => {
  const cleaned = val.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join('')}`;
};

const splitTruckNo = (truckNo: string): { num: string; code: string } => {
  const trimmed = (truckNo || '').trim();
  if (!trimmed) return { num: '', code: '' };
  const match = trimmed.match(/^(\d+)\s*(.*)$/);
  if (match) {
    return { num: match[1], code: (match[2] || '').trim() };
  }
  return { num: trimmed.replace(/\D/g, ''), code: trimmed.replace(/\d/g, '').trim() };
};

export const PermitModal: React.FC<PermitModalProps> = ({
  isOpen,
  isEditing,
  initialData,
  onClose,
  onSave,
  nextId
}) => {
  const todayStr = formatDateDDMMYYYY(new Date());

  const [formData, setFormData] = useState<TransportPermit>({
    id: nextId,
    shipperName: '',
    shipperTradeLicNo: '',
    consignee: '',
    consigneeCRNo: '',
    boeType: 'Import',
    collectionDate: todayStr,
    invoiceNumber: '',
    invoiceQty: '',
    cartons: '',
    pallets: '',
    netWtKgs: '',
    grossWtKgs: '',
    invoiceAmount: '',
    currency: 'AED',
    itemDescription: 'Accessories, Garments, Footwear',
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
    permitApplyDate: todayStr,
    permitIssueDate: '',
    deliveryDate: '',
    transportPermitNo: '',
    amtPaidInOMR: '70.000',
    remarks: DEFAULT_REMARK
  });

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [stepError, setStepError] = useState<string>('');
  const [truckDigits, setTruckDigits] = useState('');
  const [truckCode, setTruckCode] = useState('');
  const [customShipperMode, setCustomShipperMode] = useState(false);
  const [customConsigneeMode, setCustomConsigneeMode] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const todayFormatted = formatDateDDMMYYYY(new Date());
    setCurrentStep(1);
    setStepError('');

    if (initialData) {
      const merged: TransportPermit = {
        ...initialData,
        id: initialData.id || nextId,
        shipperName: initialData.shipperName || '',
        boeType: initialData.boeType || 'Import',
        collectionDate: initialData.collectionDate || initialData.permitApplyDate || todayFormatted,
        remarks: isEditing ? (initialData.remarks ?? '') : (initialData.remarks || DEFAULT_REMARK)
      };
      setFormData(merged);

      const { num, code } = splitTruckNo(merged.truckNo);
      setTruckDigits(num);
      setTruckCode(code.replace(/[^A-Za-z]/g, '').toUpperCase());

      const matchedShipper = SHIPPER_MASTER_LIST.some((s) => s.name === merged.shipperName);
      setCustomShipperMode(Boolean(merged.shipperName && !matchedShipper));

      const matchedConsignee = CONSIGNEE_MASTER_LIST.some((c) => c.name === merged.consignee);
      setCustomConsigneeMode(Boolean(merged.consignee && !matchedConsignee));
    } else {
      setFormData({
        id: nextId,
        shipperName: '',
        shipperTradeLicNo: '',
        consignee: '',
        consigneeCRNo: '',
        boeType: 'Import',
        collectionDate: todayFormatted,
        invoiceNumber: '',
        invoiceQty: '',
        cartons: '',
        pallets: '',
        netWtKgs: '',
        grossWtKgs: '',
        invoiceAmount: '',
        currency: 'AED',
        itemDescription: 'Accessories, Garments, Footwear',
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
        permitApplyDate: todayFormatted,
        permitIssueDate: '',
        deliveryDate: '',
        transportPermitNo: '',
        amtPaidInOMR: '70.000',
        remarks: DEFAULT_REMARK
      });
      setTruckDigits('');
      setTruckCode('');
      setCustomShipperMode(false);
      setCustomConsigneeMode(false);
    }
  }, [initialData, nextId, isOpen, isEditing]);

  if (!isOpen) return null;

  const selectedShipperMeta = SHIPPER_MASTER_LIST.find((s) => s.name === formData.shipperName);
  const selectedConsigneeMeta = CONSIGNEE_MASTER_LIST.find((c) => c.name === formData.consignee);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setStepError('');

    let sanitizedValue = value;
    if (name === 'invoiceQty' || name === 'cartons' || name === 'pallets') {
      sanitizedValue = value.replace(/\D/g, '');
    } else if (name === 'netWtKgs' || name === 'grossWtKgs' || name === 'invoiceAmount') {
      sanitizedValue = sanitizeDecimal(value);
    }

    setFormData((prev) => {
      const updated = { ...prev, [name]: sanitizedValue };

      if (name === 'registeredCountry') {
        updated.amtPaidInOMR = calculateAmountForCountry(sanitizedValue);
      }

      return updated;
    });
  };

  const handleTruckDigitsChange = (val: string) => {
    setStepError('');
    const digitsOnly = val.replace(/\D/g, '');
    setTruckDigits(digitsOnly);
    const combined = truckCode.trim() ? `${digitsOnly} ${truckCode.trim().toUpperCase()}` : digitsOnly;
    setFormData((prev) => ({ ...prev, truckNo: combined.trim() }));
  };

  const handleTruckCodeChange = (val: string) => {
    setStepError('');
    const cleanCode = val.toUpperCase().replace(/[^A-Z]/g, '');
    setTruckCode(cleanCode);
    const combined = cleanCode.trim() ? `${truckDigits} ${cleanCode.trim()}` : truckDigits;
    setFormData((prev) => ({ ...prev, truckNo: combined.trim() }));
  };

  const handleShipperSelect = (val: string) => {
    setStepError('');
    if (val === '__CUSTOM__') {
      setCustomShipperMode(true);
      setFormData((prev) => ({ ...prev, shipperName: '', shipperTradeLicNo: '' }));
      return;
    }
    setCustomShipperMode(false);
    const found = SHIPPER_MASTER_LIST.find((s) => s.name === val);
    setFormData((prev) => ({
      ...prev,
      shipperName: val,
      shipperTradeLicNo: found ? found.tradeLicNo : ''
    }));
  };

  const handleConsigneeSelect = (val: string) => {
    setStepError('');
    if (val === '__CUSTOM__') {
      setCustomConsigneeMode(true);
      setFormData((prev) => ({ ...prev, consignee: '', consigneeCRNo: '' }));
      return;
    }
    setCustomConsigneeMode(false);
    const found = CONSIGNEE_MASTER_LIST.find((c) => c.name === val);
    setFormData((prev) => ({
      ...prev,
      consignee: val,
      consigneeCRNo: found ? found.crNo : ''
    }));
  };

  const handleDateChange = (
    field: 'permitApplyDate' | 'permitIssueDate' | 'deliveryDate' | 'vocExpiryDate' | 'collectionDate',
    inputVal: string
  ) => {
    setStepError('');
    const formatted = inputVal ? fromInputDate(inputVal) : field === 'vocExpiryDate' ? 'N/A' : '';
    setFormData((prev) => {
      const updated = { ...prev, [field]: formatted };
      if (field === 'permitIssueDate') {
        updated.deliveryDate = formatted ? calculateDeliveryDate(formatted) : '';
      }
      return updated;
    });
  };

  const validateStep = (step: number): string | null => {
    if (step === 2) {
      if (!truckDigits.trim()) return 'Please enter the Truck Number (digits).';
    }
    if (step === 3) {
      if (!formData.consignee.trim()) return 'Please select or enter a Consignee Name.';
    }
    return null;
  };

  const handleNextStep = () => {
    const err = validateStep(currentStep);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError('');
    setCurrentStep((prev) => Math.min(STEPS.length, prev + 1));
  };

  const handlePrevStep = () => {
    setStepError('');
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleStepSelect = (targetStep: number) => {
    setStepError('');
    setCurrentStep(targetStep);
  };

  const handleFinalSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    for (let s = 1; s <= STEPS.length; s++) {
      const err = validateStep(s);
      if (err) {
        setCurrentStep(s);
        setStepError(err);
        return;
      }
    }

    const combinedTruck = truckCode.trim()
      ? `${truckDigits} ${truckCode.trim().toUpperCase()}`.trim()
      : truckDigits.trim();

    onSave(
      {
        ...formData,
        truckNo: combinedTruck,
        amtPaidInOMR: isEditing
          ? formData.amtPaidInOMR
          : calculateAmountForCountry(formData.registeredCountry)
      },
      isEditing
    );
    onClose();
  };

  const isStepCompleted = (stepId: number): boolean => {
    if (stepId === 1) return Boolean(formData.permitApplyDate || formData.permitIssueDate);
    if (stepId === 2) return Boolean(truckDigits.trim());
    if (stepId === 3) return Boolean(formData.consignee.trim());
    if (stepId === 4) return Boolean(formData.boeType || formData.invoiceNumber || formData.invoiceAmount);
    return Boolean(formData.ownerName || formData.ownerIdCrUserId);
  };

  const activeStepMeta = STEPS[currentStep - 1];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 shrink-0">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="p-2 bg-blue-600 rounded-xl text-white shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-slate-900 font-bold text-sm truncate">
                {isEditing
                  ? `Edit Permit (${formData.id})`
                  : initialData
                  ? `Duplicate Permit (${formData.id})`
                  : `Add Permit (${formData.id})`}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                Step {currentStep} of {STEPS.length} • {activeStepMeta.title}
              </div>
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

        {/* Stepper Navigation Bar (Mobile & Desktop Responsive) */}
        <div className="px-4 sm:px-6 py-3 bg-white border-b border-slate-100 shrink-0">
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {STEPS.map((step) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const completed = isStepCompleted(step.id) && currentStep > step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleStepSelect(step.id)}
                  className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2 px-1.5 sm:px-2.5 py-2 rounded-xl border text-center sm:text-left transition ${
                    isActive
                      ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm'
                      : completed
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : completed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {completed ? <Check className="w-3 h-3" /> : step.id}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-semibold leading-tight truncate max-w-full">
                    <span className="sm:hidden">{step.shortTitle}</span>
                    <span className="hidden sm:inline">{step.shortTitle}</span>
                  </span>
                  <Icon className="hidden lg:inline w-3.5 h-3.5 opacity-60 ml-auto shrink-0" />
                </button>
              );
            })}
          </div>

          {/* Progress Bar */}
          <div className="mt-2.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300 rounded-full"
              style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Scrollable Form Step Content */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (currentStep < STEPS.length) {
              handleNextStep();
            } else {
              handleFinalSubmit();
            }
          }}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5"
        >
          {stepError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{stepError}</span>
            </div>
          )}

          {/* STEP 1: Permit Tracking & Dates */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4" /> Step 1: Permit Tracking & Dates
              </h3>

              {/* Tracking ID + Draft/Ticket No */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className={isEditing ? '' : 'sm:col-span-2'}>
                  <label className="text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
                    <span>Unique Tracking ID</span>
                    <Lock className="w-3 h-3 text-slate-400" />
                    <span className="text-[10px] text-emerald-600 font-semibold">(Fixed Auto)</span>
                  </label>
                  <input
                    type="text"
                    name="id"
                    value={formData.id}
                    readOnly
                    disabled
                    className="w-full px-3 py-2.5 bg-slate-100 border border-slate-300 rounded-xl text-blue-700 text-xs font-mono font-bold cursor-not-allowed select-none"
                  />
                </div>

                <div className={isEditing ? '' : 'sm:col-span-2'}>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Permit / Ticket No. <span className="text-[10px] text-slate-400">(Draft & Permit #)</span>
                  </label>
                  <input
                    type="text"
                    name="transportPermitNo"
                    value={formData.transportPermitNo}
                    onChange={handleChange}
                    placeholder="Enter draft / ticket number"
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs font-mono focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {isEditing && (
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
                      <span>Amt. Paid In OMR</span>
                      <Lock className="w-3 h-3 text-slate-400" />
                      <span className="text-[10px] text-slate-500">(Fixed Rule)</span>
                    </label>
                    <input
                      type="text"
                      name="amtPaidInOMR"
                      value={`${formData.amtPaidInOMR} OMR`}
                      readOnly
                      disabled
                      className="w-full px-3 py-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold cursor-not-allowed select-none"
                    />
                  </div>
                )}
              </div>

              {/* All 3 Dates in One Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Permit Apply Date</label>
                  <input
                    type="date"
                    value={toInputDate(formData.permitApplyDate)}
                    onChange={(e) => handleDateChange('permitApplyDate', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Permit Issue Date <span className="text-[10px] text-slate-400">(On payment)</span>
                  </label>
                  <input
                    type="date"
                    value={toInputDate(formData.permitIssueDate)}
                    onChange={(e) => handleDateChange('permitIssueDate', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-blue-300 rounded-xl text-slate-900 text-xs font-medium focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Delivery / Expiry Date <span className="text-[10px] text-slate-400">(+4 days)</span>
                  </label>
                  <input
                    type="date"
                    value={toInputDate(formData.deliveryDate)}
                    onChange={(e) => handleDateChange('deliveryDate', e.target.value)}
                    className="w-full px-3 py-2.5 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-xs font-semibold focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Vehicle & Driver */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                <Truck className="w-4 h-4" /> Step 2: Vehicle & Driver
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Truck Number * <span className="text-[10px] text-slate-400">(Numbers + Plate Code like DXB, DS, YM)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={truckDigits}
                      onChange={(e) => handleTruckDigitsChange(e.target.value)}
                      placeholder="Number (e.g. 7525)"
                      className="flex-1 px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs font-mono font-semibold"
                    />
                    <input
                      type="text"
                      value={truckCode}
                      onChange={(e) => handleTruckCodeChange(e.target.value)}
                      placeholder="Code (A-Z e.g. DXB)"
                      className="w-36 px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-mono uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Registered Country</label>
                  <select
                    name="registeredCountry"
                    value={formData.registeredCountry}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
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
                  <label className="block text-xs font-medium text-slate-700 mb-1">Registered City</label>
                  <input
                    type="text"
                    name="regdCity"
                    value={formData.regdCity}
                    onChange={handleChange}
                    placeholder="e.g. Dubai, Muscat"
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Driver Full Name</label>
                  <input
                    type="text"
                    name="driver"
                    value={formData.driver}
                    onChange={handleChange}
                    placeholder="Enter driver full name"
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Shipper & Consignee */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                <Building className="w-4 h-4" /> Step 3: Shipper & Consignee (Auto-Fetch)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Shipper / Supplier Dropdown */}
                <div className="space-y-2.5 p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Shipper / Supplier Name</label>
                    <select
                      value={customShipperMode ? '__CUSTOM__' : formData.shipperName || ''}
                      onChange={(e) => handleShipperSelect(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                    >
                      <option value="">-- Select Shipper --</option>
                      {SHIPPER_MASTER_LIST.map((s) => (
                        <option key={s.name} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                      <option value="__CUSTOM__">+ Custom / Other Shipper</option>
                    </select>
                  </div>

                  {customShipperMode && (
                    <input
                      type="text"
                      name="shipperName"
                      value={formData.shipperName || ''}
                      onChange={handleChange}
                      placeholder="Enter custom shipper name"
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                    />
                  )}

                  <div>
                    <label className="text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
                      <span>Shipper Trade Lic No.</span>
                      <Lock className="w-3 h-3 text-slate-400" />
                    </label>
                    <input
                      type="text"
                      name="shipperTradeLicNo"
                      value={formData.shipperTradeLicNo}
                      readOnly
                      disabled
                      placeholder="Auto-fetched on shipper select"
                      className="w-full px-3 py-2.5 bg-slate-100 border border-slate-300 rounded-xl text-slate-700 text-xs font-mono cursor-not-allowed select-none"
                    />
                  </div>

                  {selectedShipperMeta && (
                    <div className="text-[10px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                      {selectedShipperMeta.validTo && (
                        <span>
                          Lic Valid To: <strong className="text-slate-700">{selectedShipperMeta.validTo}</strong>
                        </span>
                      )}
                      {selectedShipperMeta.vatTrn && (
                        <span>
                          VAT TRN: <strong className="text-slate-700 font-mono">{selectedShipperMeta.vatTrn}</strong>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Consignee Dropdown */}
                <div className="space-y-2.5 p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Consignee Name *</label>
                    <select
                      value={customConsigneeMode ? '__CUSTOM__' : formData.consignee || ''}
                      onChange={(e) => handleConsigneeSelect(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                    >
                      <option value="">-- Select Consignee --</option>
                      {CONSIGNEE_MASTER_LIST.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                      <option value="__CUSTOM__">+ Custom / Other Consignee</option>
                    </select>
                  </div>

                  {customConsigneeMode && (
                    <input
                      type="text"
                      name="consignee"
                      value={formData.consignee}
                      onChange={handleChange}
                      placeholder="Enter custom consignee name"
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                    />
                  )}

                  <div>
                    <label className="text-xs font-medium text-slate-700 mb-1 flex items-center gap-1">
                      <span>Consignee CR No.</span>
                      <Lock className="w-3 h-3 text-slate-400" />
                    </label>
                    <input
                      type="text"
                      name="consigneeCRNo"
                      value={formData.consigneeCRNo}
                      readOnly
                      disabled
                      placeholder="Auto-fetched on consignee select"
                      className="w-full px-3 py-2.5 bg-slate-100 border border-slate-300 rounded-xl text-slate-700 text-xs font-mono cursor-not-allowed select-none"
                    />
                  </div>

                  {selectedConsigneeMeta && (
                    <div className="text-[10px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                      <span>
                        CR Expiry: <strong className="text-slate-700">{selectedConsigneeMeta.crExpiryDate}</strong>
                      </span>
                      <span>
                        VATIN: <strong className="text-slate-700 font-mono">{selectedConsigneeMeta.vatin}</strong>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Cargo & Invoice Details (First Row: BOE Type -> Collection Date -> Invoice Number) */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                <Package className="w-4 h-4" /> Step 4: Cargo & Invoice Details
              </h3>

              {/* First Row: BOE Type -> Collection Date -> Invoice Number */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">BOE Type</label>
                  <select
                    name="boeType"
                    value={formData.boeType || 'Import'}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs font-medium"
                  >
                    <option value="Import">Import</option>
                    <option value="Re-Export">Re-Export</option>
                    <option value="Transit">Transit</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Collection Date</label>
                  <input
                    type="date"
                    value={toInputDate(formData.collectionDate || '')}
                    onChange={(e) => handleDateChange('collectionDate', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Invoice Number</label>
                  <input
                    type="text"
                    name="invoiceNumber"
                    value={formData.invoiceNumber || ''}
                    onChange={handleChange}
                    placeholder="e.g. APP-OM-2026-569"
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs font-mono"
                  />
                </div>
              </div>

              {/* Second Row: Qty / Cartons / Pallets / Weights (Numeric only) */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Invoice Qty</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    name="invoiceQty"
                    value={formData.invoiceQty}
                    onChange={handleChange}
                    placeholder="0"
                    className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Cartons</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    name="cartons"
                    value={formData.cartons}
                    onChange={handleChange}
                    placeholder="0"
                    className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Pallets</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    name="pallets"
                    value={formData.pallets}
                    onChange={handleChange}
                    placeholder="0"
                    className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Net Wt. (Kgs)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    name="netWtKgs"
                    value={formData.netWtKgs}
                    onChange={handleChange}
                    placeholder="0.00"
                    className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">Gross Wt (Kgs)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    name="grossWtKgs"
                    value={formData.grossWtKgs}
                    onChange={handleChange}
                    placeholder="0.00"
                    className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>
              </div>

              {/* Third Row: Invoice Amount (below Qty/Cartons) -> Currency */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Invoice Amount</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    name="invoiceAmount"
                    value={formData.invoiceAmount}
                    onChange={handleChange}
                    placeholder="0.00"
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Currency</label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                  >
                    <option value="AED">AED</option>
                    <option value="OMR">OMR</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>

              {/* Last Field: Item Description */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Item Description</label>
                <input
                  type="text"
                  name="itemDescription"
                  value={formData.itemDescription}
                  onChange={handleChange}
                  placeholder="Accessories, Garments, Footwear"
                  className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                />
              </div>
            </div>
          )}

          {/* STEP 5: Owner, Portal Login & Overall Remarks */}
          {currentStep === 5 && (
            <div className="space-y-5">
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" /> Step 5: Owner & Portal Login Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Owner Individual / Co.</label>
                    <select
                      name="ownerIndividualCo"
                      value={formData.ownerIndividualCo}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                    >
                      <option value="Company">Company</option>
                      <option value="Individual">Individual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Owner Name</label>
                    <input
                      type="text"
                      name="ownerName"
                      value={formData.ownerName}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Owner ID / CR No. / User ID</label>
                    <input
                      type="text"
                      name="ownerIdCrUserId"
                      value={formData.ownerIdCrUserId}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Portal Password (Visible for Login)</label>
                    <input
                      type="text"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter portal login password"
                      className="w-full px-3 py-2.5 bg-amber-50/70 border border-amber-300 rounded-xl text-slate-900 text-xs font-mono font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Owner Email ID</label>
                    <input
                      type="text"
                      name="ownerEmailId"
                      value={formData.ownerEmailId}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Owner Mobile No.</label>
                    <input
                      type="text"
                      name="ownerMobileNo"
                      value={formData.ownerMobileNo}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      VOC Expiry Date {formData.vocExpiryDate === 'N/A' && <span className="text-[10px] text-slate-400">(N/A)</span>}
                    </label>
                    <div className="flex items-center gap-2 max-w-sm">
                      <input
                        type="date"
                        value={toInputDate(formData.vocExpiryDate)}
                        onChange={(e) => handleDateChange('vocExpiryDate', e.target.value)}
                        className="flex-1 px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, vocExpiryDate: 'N/A' }))}
                        className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-medium"
                      >
                        N/A
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Overall Remarks (Last Combo Box) */}
              <div className="space-y-2.5 pt-4 border-t border-slate-200">
                <h3 className="text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4" /> Overall Remarks
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={REMARK_PRESETS.includes(formData.remarks) ? formData.remarks : ''}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, remarks: e.target.value }));
                    }}
                    className="px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-700 text-xs"
                  >
                    <option value="">-- Custom / Clear Remark --</option>
                    {REMARK_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                  <textarea
                    name="remarks"
                    rows={2}
                    value={formData.remarks}
                    onChange={handleChange}
                    placeholder="Type overall remarks here (leave empty if none)..."
                    className="sm:col-span-2 w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Sticky Wizard Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {currentStep === 1 ? (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition"
              >
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePrevStep}
                className="px-3.5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isEditing && currentStep < STEPS.length && (
              <button
                type="button"
                onClick={() => handleFinalSubmit()}
                className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Update</span>
              </button>
            )}

            {currentStep < STEPS.length ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleFinalSubmit()}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition"
              >
                <Save className="w-4 h-4" />
                <span>{isEditing ? 'Update Permit' : 'Save Permit'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
