import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  setDoc,
  query, 
  orderBy 
} from 'firebase/firestore';
import { db } from './firebase';
import { TransportPermit } from '../types/permit';

const COLLECTION_NAME = 'transportPermits';

// Sample initial seed data matching the user's excel spreadsheet
const INITIAL_SEED_DATA: Omit<TransportPermit, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'TRP-1001',
    shipperTradeLicNo: '63911',
    consignee: 'Apparel FZCO',
    consigneeCRNo: '1192758',
    invoiceQty: '5474',
    cartons: '5154',
    pallets: '22',
    netWtKgs: '1981.64',
    grossWtKgs: '1419.26',
    invoiceAmount: '927366.22',
    currency: 'AED',
    itemDescription: 'Accessories, Garments & Footwear',
    truckNo: '7525',
    registeredCountry: 'UAE',
    regdCity: 'Dubai',
    ownerIndividualCo: 'Company',
    ownerName: 'Al Seema Transport LLC',
    ownerIdCrUserId: '622678',
    password: '***',
    ownerEmailId: 'alseemallc@gmail.com',
    ownerMobileNo: '94554486',
    vocExpiryDate: 'N/A',
    driver: 'Ali Hamza Rjqad Ali',
    permitApplyDate: '02/12/2026',
    permitIssueDate: '02/12/2026',
    deliveryDate: '06/12/2026', // Issue date + 4 days
    transportPermitNo: 'OCRMAEL4K2',
    amtPaidInOMR: '70.000',
    remarks: 'Valid'
  },
  {
    id: 'TRP-1002',
    shipperTradeLicNo: '63911',
    consignee: 'R&D Fashion LLC',
    consigneeCRNo: '1192758',
    invoiceQty: '4981',
    cartons: '474',
    pallets: '22',
    netWtKgs: '1351.84',
    grossWtKgs: '1789.26',
    invoiceAmount: '178942.54',
    currency: 'AED',
    itemDescription: 'Garments & Accessories',
    truckNo: '41673',
    registeredCountry: 'OMAN',
    regdCity: 'Muscat',
    ownerIndividualCo: 'Company',
    ownerName: 'Sohar Goldra International SPC',
    ownerIdCrUserId: '562888',
    password: '***',
    ownerEmailId: 'sohargold@gmail.com',
    ownerMobileNo: '94554486',
    vocExpiryDate: 'N/A',
    driver: 'Abdul Ghafar Ghafour Hussain',
    permitApplyDate: '05/12/2026',
    permitIssueDate: '05/12/2026',
    deliveryDate: '09/12/2026',
    transportPermitNo: '271P5AP8J',
    amtPaidInOMR: '0.400', // Oman rule: 0.400 OMR
    remarks: 'Valid'
  },
  {
    id: 'TRP-1003',
    shipperTradeLicNo: '819743',
    consignee: 'Sprinkles General Trading LLC',
    consigneeCRNo: '1595591',
    invoiceQty: '59562',
    cartons: '59562',
    pallets: '12',
    netWtKgs: '59562',
    grossWtKgs: '4824.118',
    invoiceAmount: '186617.27',
    currency: 'OMR',
    itemDescription: 'General Cargo',
    truckNo: '58111',
    registeredCountry: 'OMAN',
    regdCity: 'Muscat',
    ownerIndividualCo: 'Company',
    ownerName: 'RUKH ALMAZAYAH TRANSPORT LLC',
    ownerIdCrUserId: '1444915',
    password: '***',
    ownerEmailId: 'N/A',
    ownerMobileNo: 'N/A',
    vocExpiryDate: 'N/A',
    driver: 'Ghulam Dastagir',
    permitApplyDate: '17/12/2026',
    permitIssueDate: '18/12/2026',
    deliveryDate: '22/12/2026', // Expired simulation date
    transportPermitNo: '',
    amtPaidInOMR: '0.400',
    remarks: 'Payment pending' // Missing permit number -> Payment pending
  }
];

export const calculateDeliveryDate = (issueDateStr: string): string => {
  if (!issueDateStr) return '';
  // Expected format DD/MM/YYYY or YYYY-MM-DD
  try {
    let parts = issueDateStr.includes('/') ? issueDateStr.split('/') : issueDateStr.split('-');
    let day = parseInt(parts[0], 10);
    let month = parseInt(parts[1], 10);
    let year = parseInt(parts[2], 10);
    
    if (issueDateStr.includes('-') && parts[0].length === 4) {
      // YYYY-MM-DD format
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      day = parseInt(parts[2], 10);
    }

    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + 4); // Add 4 days as requested ("delivery date che a aj expiry date che j permit issue date che ana thi 4 divs aagad ni")

    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
  } catch {
    return issueDateStr;
  }
};

export const calculateAmountForCountry = (country: string): string => {
  if (!country) return '70.000';
  const c = country.trim().toUpperCase();
  if (c.includes('OMAN') || c === 'OM') {
    return '0.400';
  }
  return '70.000';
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

    if (permits.length === 0) {
      // Seed initial data if empty
      for (const item of INITIAL_SEED_DATA) {
        await setDoc(doc(db, COLLECTION_NAME, item.id), {
          ...item,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        permits.push({ ...item, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      }
    }

    // Sort by ID descending or permit issue date
    return permits.sort((a, b) => b.id.localeCompare(a.id));
  } catch (error) {
    console.error('Error fetching permits from Firestore, falling back to localStorage:', error);
    const local = localStorage.getItem('transport_permits_fallback');
    if (local) {
      return JSON.parse(local);
    }
    // Save initial seed to localStorage
    const seeded = INITIAL_SEED_DATA.map(p => ({ ...p, createdAt: new Date().toISOString() }));
    localStorage.setItem('transport_permits_fallback', JSON.stringify(seeded));
    return seeded;
  }
};

export const savePermit = async (permit: TransportPermit, isEditing: boolean): Promise<void> => {
  // Auto calculate amount & remarks if needed
  const country = permit.registeredCountry || 'UAE';
  const amt = calculateAmountForCountry(country);
  const delivery = permit.deliveryDate || calculateDeliveryDate(permit.permitIssueDate);
  const remarks = !permit.transportPermitNo ? 'Payment pending' : (permit.remarks || 'Valid');

  const permitToSave: TransportPermit = {
    ...permit,
    amtPaidInOMR: permit.amtPaidInOMR || amt,
    deliveryDate: delivery,
    remarks: remarks,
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

  // Always update local fallback cache
  const local = localStorage.getItem('transport_permits_fallback');
  let list: TransportPermit[] = local ? JSON.parse(local) : [];
  if (isEditing) {
    list = list.map(p => p.id === permitToSave.id ? permitToSave : p);
  } else {
    list.unshift(permitToSave);
  }
  localStorage.setItem('transport_permits_fallback', JSON.stringify(list));
};

export const deletePermit = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  } catch (error) {
    console.error('Firestore delete error:', error);
  }

  const local = localStorage.getItem('transport_permits_fallback');
  if (local) {
    let list: TransportPermit[] = JSON.parse(local);
    list = list.filter(p => p.id !== id);
    localStorage.setItem('transport_permits_fallback', JSON.stringify(list));
  }
};

export const generateNextId = (existingPermits: TransportPermit[]): string => {
  let maxNum = 1000;
  existingPermits.forEach(p => {
    if (p.id && p.id.startsWith('TRP-')) {
      const num = parseInt(p.id.replace('TRP-', ''), 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  });
  return `TRP-${maxNum + 1}`;
};

// Helper to check permit expiry status
export const getPermitStatus = (deliveryDateStr: string): { status: 'Expired' | 'Expiring Soon' | 'Valid'; colorClass: string } => {
  if (!deliveryDateStr) return { status: 'Valid', colorClass: 'bg-green-50 text-green-700' };

  try {
    let parts = deliveryDateStr.includes('/') ? deliveryDateStr.split('/') : deliveryDateStr.split('-');
    let day = parseInt(parts[0], 10);
    let month = parseInt(parts[1], 10);
    let year = parseInt(parts[2], 10);
    if (deliveryDateStr.includes('-') && parts[0].length === 4) {
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      day = parseInt(parts[2], 10);
    }

    const expiryDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { status: 'Expired', colorClass: 'bg-red-100 text-red-800 font-semibold animate-pulse' };
    } else if (diffDays <= 4) {
      return { status: 'Expiring Soon', colorClass: 'bg-amber-100 text-amber-800 font-semibold' };
    } else {
      return { status: 'Valid', colorClass: 'bg-emerald-50 text-emerald-800' };
    }
  } catch {
    return { status: 'Valid', colorClass: 'bg-gray-50 text-gray-700' };
  }
};
