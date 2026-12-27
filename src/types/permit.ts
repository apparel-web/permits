export interface TransportPermit {
  id: string; // Unique small ID e.g. TRP-1001
  shipperName?: string;
  shipperTradeLicNo: string;
  consignee: string;
  consigneeCRNo: string;
  boeType?: string; // Import, Re-Export, Transit
  collectionDate?: string;
  invoiceNumber?: string;
  invoiceQty: string;
  cartons: string;
  pallets: string;
  netWtKgs: string;
  grossWtKgs: string;
  invoiceAmount: string;
  currency: string; // AED, USD, OMR
  itemDescription: string;
  truckNo: string;
  registeredCountry: string; // OMAN, UAE, etc.
  regdCity: string;
  ownerIndividualCo: string; // Company / Individual
  ownerName: string;
  ownerIdCrUserId: string;
  password: string;
  ownerEmailId: string;
  ownerMobileNo: string;
  vocExpiryDate: string;
  driver: string;
  permitApplyDate: string;
  permitIssueDate: string;
  deliveryDate: string; // Expiry Date = Permit Issue Date + 4 days
  transportPermitNo: string;
  amtPaidInOMR: string; // 0.400 for Oman, 70.000 for others
  remarks: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserSession {
  username: string;
  role: 'admin' | 'user';
  isAuthenticated: boolean;
}
