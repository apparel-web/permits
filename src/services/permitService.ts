import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  writeBatch,
  query
} from 'firebase/firestore';
import { db } from './firebase';
import { TransportPermit } from '../types/permit';
import { SPREADSHEET_BATCH_RECORDS } from '../data/spreadsheetBatchRecords';

const COLLECTION_NAME = 'transportPermits';
const LOCAL_STORAGE_KEY = 'transport_permits_fallback';
const SEEDED_FLAG_KEY = 'transport_permits_seeded_v1';
const BATCH_DEC2026_FLAG = 'transport_permits_batch_dec2026_v1';

// Helper to format a JS Date into DD/MM/YYYY
export const formatDateDDMMYYYY = (date: Date): string => {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
};

// Parse DD/MM/YYYY, DD-MM-YYYY, or YYYY-MM-DD into a local midnight Date
export const parsePermitDate = (dateStr: string): Date | null => {
  if (!dateStr || dateStr.trim().toUpperCase() === 'N/A') return null;
  const clean = dateStr.trim();
  const sep = clean.includes('/') ? '/' : '-';
  const parts = clean.split(sep);
  if (parts.length !== 3) return null;

  let day: number;
  let month: number;
  let year: number;

  if (parts[0].length === 4) {
    // YYYY-MM-DD
    year = parseInt(parts[0], 10);
    month = parseInt(parts[1], 10);
    day = parseInt(parts[2], 10);
  } else {
    // DD/MM/YYYY or DD-MM-YYYY
    day = parseInt(parts[0], 10);
    month = parseInt(parts[1], 10);
    year = parseInt(parts[2], 10);
  }

  if (isNaN(day) || isNaN(month) || isNaN(year) || year < 1900) return null;
  const d = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (isNaN(d.getTime())) return null;
  return d;
};

// Convert DD/MM/YYYY -> YYYY-MM-DD for <input type="date">
export const toInputDate = (dateStr: string): string => {
  const parsed = parsePermitDate(dateStr);
  if (!parsed) return '';
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Convert YYYY-MM-DD -> DD/MM/YYYY from <input type="date">
export const fromInputDate = (inputVal: string): string => {
  if (!inputVal) return '';
  const parsed = parsePermitDate(inputVal);
  if (!parsed) return inputVal;
  return formatDateDDMMYYYY(parsed);
};

// Build realistic initial seed data covering Valid, Expiring Soon (1 day left), and Expired + Payment Pending
const getInitialSeedData = (): Omit<TransportPermit, 'createdAt' | 'updatedAt'>[] => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const plusDays = (base: Date, days: number) => {
    const d = new Date(base);
    d.setDate(d.getDate() + days);
    return formatDateDDMMYYYY(d);
  };

  return [
    {
      id: 'TRP-1001',
      shipperName: 'Apparel FZCO',
      shipperTradeLicNo: '6331',
      consignee: 'Apparel International LLC',
      consigneeCRNo: '1005917',
      boeType: 'Import',
      collectionDate: plusDays(today, 0),
      invoiceNumber: 'APP-OM-2026-569',
      invoiceQty: '5474',
      cartons: '5154',
      pallets: '22',
      netWtKgs: '1981.64',
      grossWtKgs: '1419.26',
      invoiceAmount: '927366.22',
      currency: 'AED',
      itemDescription: 'Accessories, Garments & Footwear',
      truckNo: '7525 DXB',
      registeredCountry: 'UAE',
      regdCity: 'Dubai',
      ownerIndividualCo: 'Company',
      ownerName: 'Al Seema Transport LLC',
      ownerIdCrUserId: '622678',
      password: 'User@622',
      ownerEmailId: 'alseemallc@gmail.com',
      ownerMobileNo: '94554486',
      vocExpiryDate: 'N/A',
      driver: 'Ali Hamza Rjqad Ali',
      permitApplyDate: plusDays(today, 0),
      permitIssueDate: plusDays(today, 0),
      deliveryDate: plusDays(today, 4), // Valid (4 days left)
      transportPermitNo: 'OCRMAEL4K2',
      amtPaidInOMR: '70.000',
      remarks: ''
    },
    {
      id: 'TRP-1002',
      shipperName: 'R&B Fashion LLC',
      shipperTradeLicNo: '696811',
      consignee: 'R&B Fashion LLC',
      consigneeCRNo: '1192790',
      boeType: 'Re-Export',
      collectionDate: plusDays(today, -3),
      invoiceNumber: 'RDP-P2CO-MIX-26-491',
      invoiceQty: '4981',
      cartons: '474',
      pallets: '22',
      netWtKgs: '1351.84',
      grossWtKgs: '1789.26',
      invoiceAmount: '178942.54',
      currency: 'AED',
      itemDescription: 'Garments & Accessories',
      truckNo: '3766 DS',
      registeredCountry: 'OMAN',
      regdCity: 'Muscat',
      ownerIndividualCo: 'Company',
      ownerName: 'Sohar Goldra International SPC',
      ownerIdCrUserId: '562888',
      password: 'Sohar@562',
      ownerEmailId: 'sohargold@gmail.com',
      ownerMobileNo: '94554486',
      vocExpiryDate: 'N/A',
      driver: 'Abdul Ghafar Ghafour Hussain',
      permitApplyDate: plusDays(today, -3),
      permitIssueDate: plusDays(today, -3),
      deliveryDate: plusDays(today, 1), // Expiring Soon (1 day left)
      transportPermitNo: '271P5AP8J',
      amtPaidInOMR: '0.400',
      remarks: ''
    },
    {
      id: 'TRP-1003',
      shipperName: 'Sprinklez General Trading LLC',
      shipperTradeLicNo: '813743',
      consignee: 'Off Price Trading LLC',
      consigneeCRNo: '1599301',
      boeType: 'Transit',
      collectionDate: plusDays(today, -8),
      invoiceNumber: 'SPR-2026-0045',
      invoiceQty: '59562',
      cartons: '59562',
      pallets: '12',
      netWtKgs: '59562',
      grossWtKgs: '4824.118',
      invoiceAmount: '186617.27',
      currency: 'OMR',
      itemDescription: 'General Cargo',
      truckNo: '58111 YM',
      registeredCountry: 'OMAN',
      regdCity: 'Muscat',
      ownerIndividualCo: 'Company',
      ownerName: 'RUKH ALMAZAYAH TRANSPORT LLC',
      ownerIdCrUserId: '1444915',
      password: 'Rukh@144',
      ownerEmailId: 'N/A',
      ownerMobileNo: 'N/A',
      vocExpiryDate: 'N/A',
      driver: 'Ghulam Dastagir',
      permitApplyDate: plusDays(today, 0),
      permitIssueDate: '',
      deliveryDate: '', // Draft until payment date is added
      transportPermitNo: '291DRF77K',
      amtPaidInOMR: '0.400',
      remarks: 'Awaiting for truck to cross Oman border'
    }
  ];
};

export const calculateDeliveryDate = (issueDateStr: string): string => {
  if (!issueDateStr) return '';
  const date = parsePermitDate(issueDateStr);
  if (!date) return issueDateStr;
  date.setDate(date.getDate() + 4);
  return formatDateDDMMYYYY(date);
};

export const calculateAmountForCountry = (country: string): string => {
  if (!country) return '70.000';
  const c = country.trim().toUpperCase();
  if (c.includes('OMAN') || c === 'OM') {
    return '0.400';
  }
  return '70.000';
};

const extractNumericId = (id: string): number => {
  const match = id?.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

const sortPermits = (list: TransportPermit[]): TransportPermit[] => {
  return [...list].sort((a, b) => extractNumericId(b.id) - extractNumericId(a.id));
};

const getBatchRecordKey = (
  p: Pick<TransportPermit, 'invoiceNumber' | 'transportPermitNo' | 'permitIssueDate'>
): string => {
  return `${(p.invoiceNumber || '').trim()}__${(p.transportPermitNo || '').trim()}__${(p.permitIssueDate || '').trim()}`;
};

const buildBatchAdditions = (existingPermits: TransportPermit[]): TransportPermit[] => {
  const working = [...existingPermits];
  const existingKeys = new Set(working.map((p) => getBatchRecordKey(p)));
  const now = new Date().toISOString();
  const additions: TransportPermit[] = [];

  for (const rec of SPREADSHEET_BATCH_RECORDS) {
    const key = getBatchRecordKey(rec);
    if (!existingKeys.has(key)) {
      const id = generateNextId(working);
      const fullItem: TransportPermit = {
        ...rec,
        id,
        createdAt: now,
        updatedAt: now
      };
      additions.push(fullItem);
      working.push(fullItem);
      existingKeys.add(key);
    }
  }

  return additions;
};

export const fetchPermits = async (): Promise<TransportPermit[]> => {
  try {
    const q = query(collection(db, COLLECTION_NAME));
    const snapshot = await getDocs(q);
    const permits: TransportPermit[] = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as TransportPermit;
      permits.push({ ...data, id: data.id || docSnap.id });
    });

    const alreadySeeded = localStorage.getItem(SEEDED_FLAG_KEY) === 'true';
    if (permits.length === 0 && !alreadySeeded) {
      const seed = getInitialSeedData();
      const now = new Date().toISOString();
      for (const item of seed) {
        const fullItem: TransportPermit = { ...item, createdAt: now, updatedAt: now };
        await setDoc(doc(db, COLLECTION_NAME, item.id), fullItem);
        permits.push(fullItem);
      }
      localStorage.setItem(SEEDED_FLAG_KEY, 'true');
    } else if (permits.length > 0) {
      localStorage.setItem(SEEDED_FLAG_KEY, 'true');
    }

    const batchSynced = localStorage.getItem(BATCH_DEC2026_FLAG) === 'true';
    if (!batchSynced) {
      const additions = buildBatchAdditions(permits);
      if (additions.length > 0) {
        const batch = writeBatch(db);
        for (const fullItem of additions) {
          batch.set(doc(db, COLLECTION_NAME, fullItem.id), fullItem);
          permits.push(fullItem);
        }
        await batch.commit();
      }
      localStorage.setItem(BATCH_DEC2026_FLAG, 'true');
    }

    const sorted = sortPermits(permits);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sorted));
    return sorted;
  } catch (error) {
    console.error('Error fetching permits from Firestore, falling back to localStorage:', error);
    const local = localStorage.getItem(LOCAL_STORAGE_KEY);
    let list: TransportPermit[] = [];

    if (local) {
      list = JSON.parse(local);
    } else {
      const alreadySeeded = localStorage.getItem(SEEDED_FLAG_KEY) === 'true';
      if (!alreadySeeded) {
        const now = new Date().toISOString();
        list = getInitialSeedData().map((p) => ({
          ...p,
          createdAt: now,
          updatedAt: now
        }));
        localStorage.setItem(SEEDED_FLAG_KEY, 'true');
      }
    }

    const batchSynced = localStorage.getItem(BATCH_DEC2026_FLAG) === 'true';
    if (!batchSynced) {
      const additions = buildBatchAdditions(list);
      if (additions.length > 0) {
        list = [...list, ...additions];
      }
      localStorage.setItem(BATCH_DEC2026_FLAG, 'true');
    }

    const sorted = sortPermits(list);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sorted));
    return sorted;
  }
};

export const savePermit = async (permit: TransportPermit, isEditing: boolean): Promise<TransportPermit> => {
  const country = permit.registeredCountry || 'UAE';
  const fixedAmt = calculateAmountForCountry(country);
  const delivery = permit.deliveryDate || calculateDeliveryDate(permit.permitIssueDate);
  const trimmedPermitNo = (permit.transportPermitNo || '').trim();
  const remarks = (permit.remarks || '').trim();

  const permitToSave: TransportPermit = {
    ...permit,
    transportPermitNo: trimmedPermitNo,
    amtPaidInOMR: fixedAmt,
    deliveryDate: delivery,
    remarks,
    updatedAt: new Date().toISOString()
  };

  if (!isEditing && !permitToSave.createdAt) {
    permitToSave.createdAt = new Date().toISOString();
  }

  try {
    const docRef = doc(db, COLLECTION_NAME, permitToSave.id);
    await setDoc(docRef, permitToSave, { merge: true });
  } catch (error) {
    console.error('Firestore save error, saving to localStorage fallback:', error);
  }

  // Always update local fallback cache cleanly without duplicates
  const local = localStorage.getItem(LOCAL_STORAGE_KEY);
  let list: TransportPermit[] = local ? JSON.parse(local) : [];
  const exists = list.some((p) => p.id === permitToSave.id);
  if (exists) {
    list = list.map((p) => (p.id === permitToSave.id ? permitToSave : p));
  } else {
    list.unshift(permitToSave);
  }
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sortPermits(list)));
  localStorage.setItem(SEEDED_FLAG_KEY, 'true');
  return permitToSave;
};

export const deletePermit = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  } catch (error) {
    console.error('Firestore delete error:', error);
  }

  const local = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (local) {
    const list: TransportPermit[] = JSON.parse(local).filter((p: TransportPermit) => p.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
  }
};

export const generateNextId = (existingPermits: TransportPermit[]): string => {
  const existingSet = new Set(existingPermits.map((p) => p.id));
  let maxNum = 1000;
  existingPermits.forEach((p) => {
    if (p.id && p.id.startsWith('TRP-')) {
      const num = parseInt(p.id.replace('TRP-', ''), 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  });

  let nextNum = maxNum + 1;
  while (existingSet.has(`TRP-${nextNum}`)) {
    nextNum++;
  }
  return `TRP-${nextNum}`;
};

export interface PermitStatusInfo {
  status: 'Need to Apply' | 'Pending Payment' | 'Expired' | 'Expiring Soon' | 'Valid';
  daysLeft: number | null;
  label: string;
  colorClass: string;
}

// 1) No Ticket No & no Payment Date -> Need to Apply
// 2) Has Ticket No but no Payment Date -> Payment Pending (Ready to Mark Paid)
// 3) Has Payment Date -> Valid / Expiring Soon (<=1d) / Expired
export const getPermitStatus = (
  deliveryDateStr: string,
  permitIssueDateStr?: string,
  transportPermitNoStr?: string
): PermitStatusInfo => {
  const hasTicketNo = Boolean(transportPermitNoStr && transportPermitNoStr.trim());
  const hasPaymentDate = Boolean(permitIssueDateStr && permitIssueDateStr.trim());

  if (!hasTicketNo && !hasPaymentDate) {
    return {
      status: 'Need to Apply',
      daysLeft: null,
      label: 'Need to Apply',
      colorClass: 'bg-sky-50 text-sky-700 border-sky-200'
    };
  }

  if (!hasPaymentDate) {
    return {
      status: 'Pending Payment',
      daysLeft: null,
      label: 'Payment Pending',
      colorClass: 'bg-purple-50 text-purple-700 border-purple-200'
    };
  }

  const effectiveDelivery = deliveryDateStr?.trim()
    ? deliveryDateStr
    : calculateDeliveryDate(permitIssueDateStr || '');
  const expiryDate = parsePermitDate(effectiveDelivery);
  if (!expiryDate) {
    return { status: 'Valid', daysLeft: null, label: 'Valid', colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffTime = expiryDate.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      status: 'Expired',
      daysLeft: diffDays,
      label: `Expired (${Math.abs(diffDays)}d ago)`,
      colorClass: 'bg-red-50 text-red-700 border-red-200'
    };
  } else if (diffDays <= 1) {
    return {
      status: 'Expiring Soon',
      daysLeft: diffDays,
      label: diffDays === 0 ? 'Expires Today' : '1 Day Left',
      colorClass: 'bg-amber-50 text-amber-800 border-amber-300'
    };
  } else {
    return {
      status: 'Valid',
      daysLeft: diffDays,
      label: `Valid (${diffDays}d left)`,
      colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    };
  }
};
