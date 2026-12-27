export interface ShipperMaster {
  name: string;
  tradeLicNo: string;
  validFrom: string;
  validTo: string;
  vatTrn: string;
}

export interface ConsigneeMaster {
  name: string;
  crNo: string;
  crRegDate: string;
  crExpiryDate: string;
  vatin: string;
}

export const SHIPPER_MASTER_LIST: ShipperMaster[] = [
  { name: 'R&B Fashion LLC', tradeLicNo: '696811', validFrom: '20/10/2013', validTo: '19/10/2027', vatTrn: '100201491600003' },
  { name: 'Apparel FZCO', tradeLicNo: '6331', validFrom: '01/08/2005', validTo: '31/07/2027', vatTrn: '100201491600003' },
  { name: 'AGSM Middle East General Trading LLC', tradeLicNo: '1088306', validFrom: '01/09/2022', validTo: '31/08/2027', vatTrn: '100570233500003' },
  { name: 'Maverick Brands General Trading LLC', tradeLicNo: '809491', validFrom: '25/06/2018', validTo: '24/06/2027', vatTrn: '100201491600003' },
  { name: 'Shoe Plaza LLC', tradeLicNo: '537453', validFrom: '10/09/2002', validTo: '09/09/2027', vatTrn: '100201491600003' },
  { name: 'Shopfit Interior LLC', tradeLicNo: '538845', validFrom: '22/10/2002', validTo: '21/10/2027', vatTrn: '100336275100003' },
  { name: 'Apparel LLC', tradeLicNo: '235578', validFrom: '27/08/1994', validTo: '26/08/2027', vatTrn: '100201491600003' },
  { name: 'AGSM Distribution FZE', tradeLicNo: '46905158', validFrom: '11/05/2023', validTo: '31/07/2027', vatTrn: '104164627200003' },
  { name: 'Nysaa Distribution FZE', tradeLicNo: '116058693', validFrom: '22/10/2023', validTo: '21/07/2027', vatTrn: '' },
  { name: 'Nysaa Beauty LLC', tradeLicNo: '1223140', validFrom: '03/10/2023', validTo: '02/10/2027', vatTrn: '104146551700003' },
  { name: 'Koton AG Trading LLC', tradeLicNo: '276153701', validFrom: '11/11/2025', validTo: '10/11/2026', vatTrn: '104613220300003' },
  { name: '6th Street General Trading LLC', tradeLicNo: '821876', validFrom: '20/12/2018', validTo: '19/12/2026', vatTrn: '100462695600003' },
  { name: 'APPAREL BRANDS FZE', tradeLicNo: '76326634', validFrom: '11/01/2024', validTo: '31/07/2026', vatTrn: '' },
  { name: 'Japan Value Store LLC', tradeLicNo: '', validFrom: '', validTo: '', vatTrn: '' },
  { name: 'Sprinklez General Trading LLC', tradeLicNo: '813743', validFrom: '', validTo: '03/09/2027', vatTrn: '' }
];

export const CONSIGNEE_MASTER_LIST: ConsigneeMaster[] = [
  { name: 'Apparel International LLC', crNo: '1005917', crRegDate: '23/09/2006', crExpiryDate: '13/09/2031', vatin: 'OM1200045218' },
  { name: 'R&B Fashion LLC', crNo: '1192790', crRegDate: '17/03/2014', crExpiryDate: '05/03/2029', vatin: 'OM1200045218' },
  { name: 'Shopfit International Contracting LLC', crNo: '1257429', crRegDate: '25/05/2016', crExpiryDate: '07/03/2026', vatin: 'OM1100018914' },
  { name: 'Millennial Fashion Trading LLC', crNo: '1337304', crRegDate: '11/02/2019', crExpiryDate: '10/01/2029', vatin: 'OM1100024169' },
  { name: 'Creative Brands Enterprises LLC', crNo: '1370481', crRegDate: '06/09/2020', crExpiryDate: '20/04/2030', vatin: 'OM1100018957' },
  { name: 'Nysaa Cosmetics SPC', crNo: '1593864', crRegDate: '22/01/2025', crExpiryDate: '13/01/2028', vatin: 'OM1100461799' },
  { name: 'Koton Fashion Trading LLC', crNo: '1594727', crRegDate: '29/01/2025', crExpiryDate: '13/01/2028', vatin: 'OM1100461983' },
  { name: 'AGSM General Trading SPC', crNo: '1594728', crRegDate: '29/01/2025', crExpiryDate: '13/01/2028', vatin: 'OM1100462003' },
  { name: "Dyanamic Gateway Cafe Int'l LLC", crNo: '1343023', crRegDate: '29/04/2019', crExpiryDate: '17/04/2029', vatin: 'OM1100011907' },
  { name: '6th Street General Trading LLC', crNo: '1370342', crRegDate: '03/09/2020', crExpiryDate: '25/08/2030', vatin: 'OM1100018930' },
  { name: 'Off Price Trading LLC', crNo: '1599301', crRegDate: '10/03/2025', crExpiryDate: '03/03/2030', vatin: 'OM1100463719' },
  { name: 'Rituals Cosmetics ME SPC', crNo: '1659423', crRegDate: '09/06/2026', crExpiryDate: '01/06/2031', vatin: 'OM1100542150' }
];
