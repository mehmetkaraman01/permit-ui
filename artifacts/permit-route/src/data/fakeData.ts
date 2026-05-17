import { create } from "zustand";

export interface Company {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  dot: string;
  mc: string;
}

export interface AxleInfo {
  weight: string;
  spacing: string;
}

export interface Trip {
  id: string;
  route: string;
  truck: string;
  trailer: string;
  states: string[];
  status: string;
  stateStatuses: { state: string; status: string; color: string }[];
  startDate: string;
  lastUpdated: string;
  companyId?: string;
}

export interface AnnualPermit {
  id: string;
  company: string;
  truck: string;
  trailer: string;
  state: string;
  type: string;
  validFrom: string;
  validUntil: string;
  coverageLimits: string;
  status: string;
  color: string;
}

export interface Equipment {
  id: string;
  year?: string;
  make: string;
  plate: string;
  licenseState?: string;
  status: string;
  type?: string;
  length?: string;
  vin?: string;
  serialNumber?: string;
  mpg?: string;
  companyId?: string;
  axles?: AxleInfo[];
}

export interface Document {
  id: string;
  name: string;
  type: "pdf" | "image" | "zip";
}

export interface AIRoute {
  tripId: string;
  route: string;
  confidence: string;
  status: string;
  color: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "warning" | "info" | "success" | "error";
  link?: string;
  read: boolean;
  timestamp: string;
}

export interface RPAJob {
  id: string;
  state: string;
  tripId: string;
  adapter: string;
  status: string;
  color: string;
  currentStep: string;
  lastUpdated: string;
}

// ─── Companies ────────────────────────────────────────────────────────────────

export const companies: Company[] = [
  { id: "lonestar", name: "Lone Star Heavy Haul LLC", email: "permits@lonestarheavyhaul.com", phone: "214-555-0198", address: "1820 Industrial Blvd", city: "Houston", state: "TX", zip: "77029", dot: "2847291", mc: "MC-883421" },
  { id: "blueridge", name: "Blue Ridge Transport Inc.", email: "dispatch@blueridgetransport.com", phone: "540-555-0147", address: "440 Logistics Pkwy", city: "Roanoke", state: "VA", zip: "24018", dot: "1934821", mc: "MC-441239" },
  { id: "pacific", name: "Pacific Crane Movers", email: "ops@pacificcrane.com", phone: "415-555-0233", address: "5500 Port Way", city: "Oakland", state: "CA", zip: "94601", dot: "3012891", mc: "MC-770182" },
  { id: "gulfcoast", name: "Gulf Coast Haulers", email: "permits@gulfcoasthaulers.com", phone: "713-555-0178", address: "900 Bayou Dr", city: "Beaumont", state: "TX", zip: "77702", dot: "2103948", mc: "MC-554921" },
  { id: "sierra", name: "Sierra Oversize Logistics", email: "info@sierraoversize.com", phone: "775-555-0092", address: "220 Mountain View Rd", city: "Reno", state: "NV", zip: "89501", dot: "2958341", mc: "MC-663317" },
];

// ─── Initial Data ─────────────────────────────────────────────────────────────

export const initialTrips: Trip[] = [
  { id: "TRIP-1001", route: "Houston TX → Fresno CA", truck: "T-104", trailer: "RGN-55", states: ["TX", "CA"], status: "Partially Filed", stateStatuses: [{ state: "TX", status: "Covered by Annual Permit", color: "purple" }, { state: "CA", status: "Waiting Admin Review", color: "yellow" }], startDate: "May 10 2026", lastUpdated: "May 8 2026", companyId: "lonestar" },
  { id: "TRIP-1002", route: "Dallas TX → Austin TX", truck: "T-205", trailer: "STEP-48", states: ["TX"], status: "Approved", stateStatuses: [{ state: "TX", status: "Approved", color: "green" }], startDate: "May 11 2026", lastUpdated: "May 9 2026", companyId: "lonestar" },
  { id: "TRIP-1003", route: "Los Angeles CA → San Diego CA", truck: "T-104", trailer: "RGN-55", states: ["CA"], status: "Filing In Progress", stateStatuses: [{ state: "CA", status: "RPA Running", color: "blue" }], startDate: "May 12 2026", lastUpdated: "May 10 2026", companyId: "lonestar" },
  { id: "TRIP-1004", route: "San Antonio TX → Sacramento CA", truck: "T-301", trailer: "FLAT-53", states: ["TX", "CA"], status: "Submitted to State", stateStatuses: [{ state: "TX", status: "Submitted", color: "blue" }, { state: "CA", status: "Submitted", color: "blue" }], startDate: "May 13 2026", lastUpdated: "May 11 2026", companyId: "blueridge" },
  { id: "TRIP-1005", route: "El Paso TX → Bakersfield CA", truck: "T-104", trailer: "STEP-48", states: ["TX", "CA"], status: "New Filing Required", stateStatuses: [{ state: "TX", status: "Trailer Mismatch", color: "orange" }, { state: "CA", status: "Need More Info", color: "orange" }], startDate: "May 14 2026", lastUpdated: "May 12 2026", companyId: "lonestar" },
  { id: "TRIP-1006", route: "Fort Worth TX → Laredo TX", truck: "T-502", trailer: "STEP-48", states: ["TX"], status: "Covered", stateStatuses: [{ state: "TX", status: "Covered by Annual Permit", color: "purple" }], startDate: "May 15 2026", lastUpdated: "May 13 2026", companyId: "lonestar" },
  { id: "TRIP-1007", route: "Oakland CA → Phoenix AZ", truck: "T-700", trailer: "RGN-60", states: ["CA"], status: "New Filing Required", stateStatuses: [{ state: "CA", status: "Tractor Mismatch", color: "orange" }], startDate: "May 16 2026", lastUpdated: "May 14 2026", companyId: "pacific" },
  { id: "TRIP-1008", route: "Fresno CA → Dallas TX", truck: "T-104", trailer: "LOW-48", states: ["CA", "TX"], status: "Failed Action Needed", stateStatuses: [{ state: "CA", status: "Failed", color: "red" }, { state: "TX", status: "Equipment Mismatch", color: "orange" }], startDate: "May 17 2026", lastUpdated: "May 15 2026", companyId: "lonestar" },
  { id: "TRIP-1009", route: "Corpus Christi TX → Los Angeles CA", truck: "T-909", trailer: "LOW-48", states: ["TX", "CA"], status: "Draft", stateStatuses: [{ state: "TX", status: "Not Started", color: "gray" }, { state: "CA", status: "Not Started", color: "gray" }], startDate: "May 18 2026", lastUpdated: "May 16 2026", companyId: "gulfcoast" },
  { id: "TRIP-1010", route: "San Jose CA → Sacramento CA", truck: "T-401", trailer: "EXT-60", states: ["CA"], status: "Completed", stateStatuses: [{ state: "CA", status: "Approved PDF Ready", color: "green" }], startDate: "May 19 2026", lastUpdated: "May 17 2026", companyId: "pacific" },
];

export const initialAnnualPermits: AnnualPermit[] = [
  { id: "TX-ANN-88421", company: "Lone Star Heavy Haul", truck: "T-104", trailer: "RGN-55", state: "TX", type: "Oversize+Overweight", validFrom: "Jan 1 2026", validUntil: "Dec 31 2026", coverageLimits: "160k lbs, 14'6 height, 13' width", status: "Active", color: "green" },
  { id: "CA-ANN-44192", company: "Lone Star Heavy Haul", truck: "T-104", trailer: "STEP-48", state: "CA", type: "Overweight", validFrom: "Jan 1 2026", validUntil: "Dec 31 2026", coverageLimits: "120k lbs, 12' width", status: "Active", color: "green" },
  { id: "TX-ANN-55710", company: "Blue Ridge Transport", truck: "T-301", trailer: "FLAT-53", state: "TX", type: "Oversize", validFrom: "Feb 1 2026", validUntil: "Jan 31 2027", coverageLimits: "14' height, 12' width", status: "Active", color: "green" },
  { id: "CA-ANN-77318", company: "West Coast Heavy", truck: "T-401", trailer: "RGN-60", state: "CA", type: "Oversize", validFrom: "Mar 1 2026", validUntil: "Feb 28 2027", coverageLimits: "14' height, 13' width", status: "Active", color: "green" },
  { id: "TX-ANN-12290", company: "Titan Hauling", truck: "T-502", trailer: "STEP-48", state: "TX", type: "Overweight", validFrom: "Jan 15 2026", validUntil: "Jan 14 2027", coverageLimits: "150k lbs", status: "Active", color: "green" },
  { id: "CA-ANN-88901", company: "Pacific Crane Movers", truck: "T-700", trailer: "LOW-48", state: "CA", type: "Oversize+Overweight", validFrom: "Apr 1 2026", validUntil: "Mar 31 2027", coverageLimits: "160k lbs, 14'6 height", status: "Active", color: "green" },
  { id: "TX-ANN-44328", company: "Lone Star Heavy Haul", truck: "T-205", trailer: "STEP-48", state: "TX", type: "Oversize", validFrom: "Jan 1 2025", validUntil: "Dec 31 2025", coverageLimits: "12' width", status: "Expired", color: "red" },
  { id: "CA-ANN-66182", company: "Golden State Freight", truck: "T-811", trailer: "RGN-55", state: "CA", type: "Oversize", validFrom: "Jan 1 2026", validUntil: "Jun 30 2026", coverageLimits: "13' width", status: "Expiring Soon", color: "yellow" },
  { id: "TX-ANN-90218", company: "Gulf Coast Haulers", truck: "T-909", trailer: "FLAT-53", state: "TX", type: "Overweight", validFrom: "May 1 2026", validUntil: "Apr 30 2027", coverageLimits: "155k lbs", status: "Active", color: "green" },
  { id: "CA-ANN-11873", company: "Sierra Oversize", truck: "T-100", trailer: "RGN-60", state: "CA", type: "Oversize", validFrom: "Jan 1 2026", validUntil: "Dec 31 2026", coverageLimits: "Route restricted", status: "Needs Review", color: "orange" },
];

export const initialTractors: Equipment[] = [
  { id: "T-104", year: "2022", make: "2022 Peterbilt 389", plate: "TX plate KJ9218", licenseState: "TX", vin: "1XPXD49X1ND784221", status: "Active", mpg: "6.5", companyId: "lonestar", axles: [{ weight: "12,000", spacing: "0' 0\"" }, { weight: "17,000", spacing: "14' 2\"" }, { weight: "17,000", spacing: "4' 6\"" }] },
  { id: "T-205", year: "2021", make: "2021 Freightliner Cascadia", plate: "CA plate 8TRK452", licenseState: "CA", vin: "1FUJGBDV9MLGM2910", status: "Active", mpg: "7.0", companyId: "lonestar", axles: [{ weight: "12,000", spacing: "0' 0\"" }, { weight: "18,000", spacing: "15' 0\"" }, { weight: "18,000", spacing: "4' 6\"" }] },
  { id: "T-301", year: "2020", make: "2020 Kenworth W900", plate: "TX plate TX8842", licenseState: "TX", vin: "1NKWX0TX0LJ410882", status: "Active", mpg: "6.2", companyId: "blueridge", axles: [{ weight: "13,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "16' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "T-401", year: "2023", make: "2023 Peterbilt 579", plate: "CA plate CA7721", licenseState: "CA", vin: "2NP3LK0X7PM642318", status: "Active", mpg: "7.2", companyId: "pacific", axles: [{ weight: "12,000", spacing: "0' 0\"" }, { weight: "18,000", spacing: "14' 6\"" }, { weight: "18,000", spacing: "4' 6\"" }] },
  { id: "T-700", year: "2022", make: "2022 Mack Anthem", plate: "CA plate CA3309", licenseState: "CA", vin: "1M1AN07Y5NM002201", status: "Active", mpg: "6.8", companyId: "pacific", axles: [{ weight: "13,000", spacing: "0' 0\"" }, { weight: "18,000", spacing: "15' 4\"" }, { weight: "18,000", spacing: "4' 6\"" }] },
  { id: "T-811", year: "2020", make: "2020 International LT", plate: "CA plate CA8841", licenseState: "CA", vin: "3HSDJSJR7LN544102", status: "Active", mpg: "6.5", companyId: "blueridge", axles: [{ weight: "12,000", spacing: "0' 0\"" }, { weight: "17,000", spacing: "14' 0\"" }, { weight: "17,000", spacing: "4' 6\"" }] },
  { id: "T-909", year: "2021", make: "2021 Western Star 4900", plate: "TX plate TX9918", licenseState: "TX", vin: "5KJJAJBR3MPGX3812", status: "Active", mpg: "5.8", companyId: "gulfcoast", axles: [{ weight: "14,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "16' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "T-612", year: "2024", make: "2024 Freightliner 122SD", plate: "TX plate TX7344", licenseState: "TX", vin: "1FUJG5DY8NLHK8812", status: "Active", mpg: "6.3", companyId: "lonestar", axles: [{ weight: "14,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "15' 8\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "T-502", year: "2019", make: "2019 Volvo VNL", plate: "TX plate TX5521", licenseState: "TX", vin: "4V4NC9EH3KN207401", status: "Maintenance", mpg: "6.0", companyId: "lonestar", axles: [{ weight: "12,000", spacing: "0' 0\"" }, { weight: "17,000", spacing: "14' 0\"" }, { weight: "17,000", spacing: "4' 6\"" }] },
  { id: "T-100", year: "2018", make: "2018 Kenworth T880", plate: "CA plate CA1102", licenseState: "CA", vin: "1NKZX4TX7JJ214809", status: "Needs Inspection", mpg: "5.9", companyId: "sierra", axles: [{ weight: "13,000", spacing: "0' 0\"" }, { weight: "18,000", spacing: "15' 0\"" }, { weight: "18,000", spacing: "4' 6\"" }] },
];

export const initialTrailers: Equipment[] = [
  { id: "RGN-55", year: "2020", make: "2020 Fontaine RGN", length: "55ft", plate: "TX plate 77B-4412", licenseState: "TX", vin: "FNT2020RGN55001A", serialNumber: "FNT2020RGN55001", type: "Lowboy/RGN", status: "Active", companyId: "lonestar", axles: [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "STEP-48", year: "2021", make: "2021 Dorsey Step Deck", length: "48ft", plate: "CA plate 44T-9912", licenseState: "CA", vin: "DOR2021STP48992B", serialNumber: "DOR2021STP48992", type: "Step Deck", status: "Active", companyId: "lonestar", axles: [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "FLAT-53", year: "2019", make: "2019 Utility Flatbed", length: "53ft", plate: "TX plate 11F-8831", licenseState: "TX", vin: "UTL2019FLT53118C", serialNumber: "UTL2019FLT53118", type: "Flatbed", status: "Active", companyId: "blueridge", axles: [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "RGN-60", year: "2022", make: "2022 Trail King RGN", length: "60ft", plate: "CA plate 91R-7812", licenseState: "CA", vin: "TRK2022RGN60781D", serialNumber: "TRK2022RGN60781", type: "RGN", status: "Active", companyId: "pacific", axles: [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "LOW-48", year: "2020", make: "2020 XL Specialized Lowboy", length: "48ft", plate: "TX plate 19L-6611", licenseState: "TX", vin: "XLS2020LOW48661E", serialNumber: "XLS2020LOW48661", type: "Lowboy", status: "Active", companyId: "gulfcoast", axles: [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "EXT-60", year: "2021", make: "2021 Faymonville Extendable", length: "60ft", plate: "CA plate 28E-8842", licenseState: "CA", vin: "FAY2021EXT60884F", serialNumber: "FAY2021EXT60884", type: "Extendable", status: "Active", companyId: "pacific", axles: [{ weight: "18,000", spacing: "0' 0\"" }, { weight: "18,000", spacing: "4' 6\"" }, { weight: "18,000", spacing: "4' 6\"" }, { weight: "18,000", spacing: "4' 6\"" }] },
  { id: "RGN-50", year: "2019", make: "2019 Talbert RGN", length: "50ft", plate: "CA plate 41R-7732", licenseState: "CA", vin: "TAL2019RGN50773G", serialNumber: "TAL2019RGN50773", type: "RGN", status: "Active", companyId: "sierra", axles: [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "FLAT-48", year: "2023", make: "2023 Reitnouer Flatbed", length: "48ft", plate: "TX plate 91F-5510", licenseState: "TX", vin: "REI2023FLT48551H", serialNumber: "REI2023FLT48551", type: "Flatbed", status: "Active", companyId: "lonestar", axles: [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "STEP-53", year: "2018", make: "2018 Great Dane Step Deck", length: "53ft", plate: "TX plate 31S-9001", licenseState: "TX", vin: "GRD2018STP53900I", serialNumber: "GRD2018STP53900", type: "Step Deck", status: "Maintenance", companyId: "blueridge", axles: [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
  { id: "LOW-60", year: "2022", make: "2022 Aspen Lowboy", length: "60ft", plate: "CA plate 77L-3321", licenseState: "CA", vin: "ASP2022LOW60332J", serialNumber: "ASP2022LOW60332", type: "Lowboy", status: "Needs Inspection", companyId: "sierra", axles: [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }] },
];

export const initialRPAJobs: RPAJob[] = [
  { id: "RPA-2044", state: "CA", tripId: "TRIP-1001", adapter: "CaliforniaPortalAdapter", status: "Waiting Admin Review", color: "yellow", currentStep: "Review Screen Captured", lastUpdated: "May 8 2026" },
  { id: "RPA-2045", state: "TX", tripId: "TRIP-1011", adapter: "TexasPortalAdapter", status: "Waiting MFA", color: "orange", currentStep: "Login", lastUpdated: "May 8 2026" },
  { id: "RPA-2046", state: "CA", tripId: "TRIP-1008", adapter: "CaliforniaPortalAdapter", status: "Failed", color: "red", currentStep: "Portal Timeout", lastUpdated: "May 8 2026" },
  { id: "RPA-2047", state: "TX", tripId: "TRIP-1004", adapter: "TexasPortalAdapter", status: "Submitted", color: "blue", currentStep: "Confirmation Captured", lastUpdated: "May 8 2026" },
  { id: "RPA-2048", state: "CA", tripId: "TRIP-1004", adapter: "CaliforniaPortalAdapter", status: "Submitted", color: "blue", currentStep: "State Reviewing", lastUpdated: "May 8 2026" },
  { id: "RPA-2049", state: "CA", tripId: "TRIP-1003", adapter: "CaliforniaPortalAdapter", status: "Running", color: "blue", currentStep: "Filling Load Info", lastUpdated: "May 8 2026" },
  { id: "RPA-2050", state: "TX", tripId: "TRIP-1005", adapter: "TexasPortalAdapter", status: "Queued", color: "gray", currentStep: "Waiting Worker", lastUpdated: "May 8 2026" },
  { id: "RPA-2051", state: "CA", tripId: "TRIP-1007", adapter: "CaliforniaPortalAdapter", status: "Waiting Admin Review", color: "yellow", currentStep: "Form Filled", lastUpdated: "May 8 2026" },
  { id: "RPA-2052", state: "TX", tripId: "TRIP-1012", adapter: "TexasPortalAdapter", status: "Completed", color: "green", currentStep: "PDF Downloaded", lastUpdated: "May 8 2026" },
  { id: "RPA-2053", state: "CA", tripId: "TRIP-1013", adapter: "CaliforniaPortalAdapter", status: "Cancelled", color: "gray", currentStep: "Cancelled by Admin", lastUpdated: "May 8 2026" },
];

export const initialDocuments: Document[] = [
  { id: "1", name: "texas-annual-permit-TX-ANN-88421.pdf", type: "pdf" },
  { id: "2", name: "california-review-screen-RPA-2044.png", type: "image" },
  { id: "3", name: "request-summary-TRIP-1001.pdf", type: "pdf" },
  { id: "4", name: "insurance-certificate-lonestar.pdf", type: "pdf" },
  { id: "5", name: "load-photo-komatsu-pc490.jpg", type: "image" },
  { id: "6", name: "texas-confirmation-TXP-2026-445912.pdf", type: "pdf" },
  { id: "7", name: "california-approved-permit-TRIP-1010.pdf", type: "pdf" },
  { id: "8", name: "axle-configuration-TRIP-1001.pdf", type: "pdf" },
  { id: "9", name: "route-notes-houston-fresno.pdf", type: "pdf" },
  { id: "10", name: "rpa-trace-california-RPA-2044.zip", type: "zip" },
];

export const initialNotifications: Notification[] = [
  { id: "N-001", title: "Permit Expiring Soon", message: "CA-ANN-66182 expires Jun 30, 2026 — renew before it lapses.", type: "warning", link: "/annual-permits", read: false, timestamp: "May 4, 08:15 AM" },
  { id: "N-002", title: "RPA Job Failed", message: "RPA-2046 failed on CA portal — portal timeout. Manual review needed.", type: "error", link: "/rpa-jobs/RPA-2046", read: false, timestamp: "May 4, 09:30 AM" },
];

export const initialAIRoutes: AIRoute[] = [
  { tripId: "TRIP-1001", route: "Houston→Fresno", confidence: "87%", status: "Human Review Required", color: "yellow" },
  { tripId: "TRIP-1002", route: "Dallas→Austin", confidence: "94%", status: "Ready", color: "green" },
  { tripId: "TRIP-1003", route: "Los Angeles→San Diego", confidence: "91%", status: "Ready", color: "green" },
  { tripId: "TRIP-1004", route: "San Antonio→Sacramento", confidence: "82%", status: "Human Review Required", color: "yellow" },
  { tripId: "TRIP-1005", route: "El Paso→Bakersfield", confidence: "76%", status: "Needs Review", color: "orange" },
  { tripId: "TRIP-1006", route: "Fort Worth→Laredo", confidence: "96%", status: "Ready", color: "green" },
  { tripId: "TRIP-1007", route: "Oakland→Phoenix", confidence: "84%", status: "Human Review Required", color: "yellow" },
  { tripId: "TRIP-1008", route: "Fresno→Dallas", confidence: "68%", status: "Failed/Needs Better PDF", color: "red" },
  { tripId: "TRIP-1009", route: "Corpus Christi→Los Angeles", confidence: "—", status: "Not Started", color: "gray" },
  { tripId: "TRIP-1010", route: "San Jose→Sacramento", confidence: "93%", status: "Published", color: "green" },
];

// ─── Store ────────────────────────────────────────────────────────────────────

interface AppState {
  companies: Company[];
  selectedCompanyId: string;
  setSelectedCompany: (id: string) => void;
  trips: Trip[];
  addTrip: (trip: Trip) => void;
  annualPermits: AnnualPermit[];
  tractors: Equipment[];
  addTractor: (t: Equipment) => void;
  updateTractor: (t: Equipment) => void;
  trailers: Equipment[];
  addTrailer: (t: Equipment) => void;
  updateTrailer: (t: Equipment) => void;
  rpaJobs: RPAJob[];
  updateRpaJobStatus: (id: string, status: string, color: string) => void;
  documents: Document[];
  aiRoutes: AIRoute[];
  notifications: Notification[];
  addNotification: (n: Notification) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

export const useStore = create<AppState>((set) => ({
  companies,
  selectedCompanyId: "lonestar",
  setSelectedCompany: (id) => set({ selectedCompanyId: id }),
  trips: initialTrips,
  addTrip: (trip) => set((state) => ({ trips: [trip, ...state.trips] })),
  annualPermits: initialAnnualPermits,
  tractors: initialTractors,
  addTractor: (t) => set((state) => ({ tractors: [...state.tractors, t] })),
  updateTractor: (t) => set((state) => ({ tractors: state.tractors.map((tr) => tr.id === t.id ? t : tr) })),
  trailers: initialTrailers,
  addTrailer: (t) => set((state) => ({ trailers: [...state.trailers, t] })),
  updateTrailer: (t) => set((state) => ({ trailers: state.trailers.map((tr) => tr.id === t.id ? t : tr) })),
  rpaJobs: initialRPAJobs,
  updateRpaJobStatus: (id, status, color) => set((state) => ({
    rpaJobs: state.rpaJobs.map((job) => job.id === id ? { ...job, status, color } : job),
  })),
  documents: initialDocuments,
  aiRoutes: initialAIRoutes,
  notifications: initialNotifications,
  addNotification: (n) => set((state) => ({ notifications: [n, ...state.notifications] })),
  markNotificationRead: (id) => set((state) => ({
    notifications: state.notifications.map((n) => n.id === id ? { ...n, read: true } : n),
  })),
  markAllNotificationsRead: () => set((state) => ({
    notifications: state.notifications.map((n) => ({ ...n, read: true })),
  })),
}));
