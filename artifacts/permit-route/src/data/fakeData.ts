import { create } from "zustand";

export interface Company {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  dot: string;
  feid: string;
  mc: string;
  txId: string;
  caId: string;
  insurance: string;
  policy: string;
  policyExpiry: string;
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
  companyId: string;
}

export interface AnnualPermit {
  id: string;
  company: string;
  companyId: string;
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
  companyId: string;
  axles?: AxleInfo[];
}

export interface Document {
  id: string;
  name: string;
  type: "pdf" | "image" | "zip";
  companyId: string;
  docType: string;
  status: string;
  uploadDate: string;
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
  companyId: string;
}

export interface DashboardStats {
  totalTrips: number;
  filingInProgress: number;
  waitingAdminReview: number;
  approvedCovered: number;
}

// ─── Companies ────────────────────────────────────────────────────────────────

export const companies: Company[] = [
  {
    id: "lonestar", name: "Lone Star Heavy Haul LLC", initials: "LS",
    email: "permits@lonestarheavyhaul.com", phone: "214-555-0198",
    address: "1820 Industrial Blvd", city: "Dallas", state: "TX", zip: "75207",
    dot: "3489217", feid: "82-4567890", mc: "MC-774455",
    txId: "TX-998271", caId: "CA-445812",
    insurance: "Great Plains Commercial Insurance", policy: "GP-889214-OS", policyExpiry: "Dec 31, 2026",
  },
  {
    id: "blueridge", name: "Blue Ridge Transport Inc.", initials: "BR",
    email: "dispatch@blueridgetransport.com", phone: "614-555-0144",
    address: "440 Logistics Pkwy", city: "Columbus", state: "OH", zip: "43215",
    dot: "2748812", feid: "31-9087764", mc: "MC-551284",
    txId: "TX-551284", caId: "CA-662190",
    insurance: "Buckeye Commercial Mutual", policy: "BCM-771200", policyExpiry: "Nov 30, 2026",
  },
  {
    id: "pacific", name: "Pacific Crane Movers", initials: "PC",
    email: "permits@pacificcranemovers.com", phone: "323-555-0118",
    address: "5500 Port Way", city: "Los Angeles", state: "CA", zip: "90011",
    dot: "3981120", feid: "95-3344551", mc: "MC-910245",
    txId: "TX-772901", caId: "CA-100872",
    insurance: "Western Heavy Transport Insurance", policy: "WHT-448801", policyExpiry: "Oct 15, 2026",
  },
  {
    id: "gulfcoast", name: "Gulf Coast Haulers", initials: "GC",
    email: "permits@gulfcoasthaulers.com", phone: "713-555-0187",
    address: "900 Bayou Dr", city: "Houston", state: "TX", zip: "77002",
    dot: "3017744", feid: "76-1190044", mc: "MC-335901",
    txId: "TX-301774", caId: "CA-772145",
    insurance: "Gulf Commercial Coverage", policy: "GCC-990128", policyExpiry: "Sep 30, 2026",
  },
  {
    id: "sierra", name: "Sierra Oversize Logistics", initials: "SO",
    email: "ops@sierraoversize.com", phone: "559-555-0172",
    address: "220 Mountain View Rd", city: "Fresno", state: "CA", zip: "93720",
    dot: "4112880", feid: "94-5588120", mc: "MC-780119",
    txId: "TX-889120", caId: "CA-552780",
    insurance: "Sierra Risk Partners", policy: "SRP-778210", policyExpiry: "Aug 31, 2026",
  },
];

export const dashboardStats: Record<string, DashboardStats> = {
  lonestar:  { totalTrips: 18, filingInProgress: 4, waitingAdminReview: 2, approvedCovered: 8 },
  blueridge: { totalTrips: 11, filingInProgress: 2, waitingAdminReview: 0, approvedCovered: 5 },
  pacific:   { totalTrips: 24, filingInProgress: 6, waitingAdminReview: 3, approvedCovered: 12 },
  gulfcoast: { totalTrips: 15, filingInProgress: 3, waitingAdminReview: 2, approvedCovered: 7 },
  sierra:    { totalTrips: 9,  filingInProgress: 1, waitingAdminReview: 1, approvedCovered: 4 },
};

// ─── Trips ────────────────────────────────────────────────────────────────────

export const initialTrips: Trip[] = [
  // Lone Star
  { id: "TRIP-LS-1001", route: "Houston TX → Fresno CA",       truck: "T-104",    trailer: "RGN-55",    states: ["TX","NM","AZ","CA"], companyId: "lonestar",  status: "Partially Filed",    stateStatuses: [{ state: "TX", status: "Covered by Annual Permit", color: "purple" }, { state: "NM", status: "No Permit Required", color: "gray" }, { state: "AZ", status: "Manual/Future Automation", color: "orange" }, { state: "CA", status: "Waiting Admin Review", color: "yellow" }], startDate: "May 10 2026", lastUpdated: "May 8 2026" },
  { id: "TRIP-LS-1002", route: "Dallas TX → Austin TX",        truck: "T-205",    trailer: "STEP-48",   states: ["TX"],                companyId: "lonestar",  status: "Approved",           stateStatuses: [{ state: "TX", status: "Approved", color: "green" }], startDate: "May 11 2026", lastUpdated: "May 9 2026" },
  { id: "TRIP-LS-1003", route: "San Antonio TX → Sacramento CA", truck: "T-612", trailer: "FLAT-48",   states: ["TX","NM","AZ","CA"], companyId: "lonestar",  status: "Submitted to State", stateStatuses: [{ state: "TX", status: "Submitted", color: "blue" }, { state: "CA", status: "Submitted", color: "blue" }], startDate: "May 13 2026", lastUpdated: "May 11 2026" },
  { id: "TRIP-LS-1004", route: "Fort Worth TX → Laredo TX",    truck: "T-612",    trailer: "RGN-LS-42", states: ["TX"],                companyId: "lonestar",  status: "Covered",            stateStatuses: [{ state: "TX", status: "Covered by Annual Permit", color: "purple" }], startDate: "May 15 2026", lastUpdated: "May 13 2026" },
  { id: "TRIP-LS-1005", route: "Corpus Christi TX → Los Angeles CA", truck: "T-502", trailer: "STEP-LS-35", states: ["TX","NM","AZ","CA"], companyId: "lonestar", status: "Draft", stateStatuses: [{ state: "TX", status: "Not Started", color: "gray" }, { state: "CA", status: "Not Started", color: "gray" }], startDate: "May 18 2026", lastUpdated: "May 16 2026" },
  // Blue Ridge
  { id: "TRIP-BR-2001", route: "Columbus OH → Nashville TN",   truck: "T-301",    trailer: "FLAT-53",   states: ["OH","KY","TN"],      companyId: "blueridge", status: "Submitted to State", stateStatuses: [{ state: "OH", status: "Submitted", color: "blue" }, { state: "KY", status: "Submitted", color: "blue" }, { state: "TN", status: "Submitted", color: "blue" }], startDate: "May 10 2026", lastUpdated: "May 8 2026" },
  { id: "TRIP-BR-2002", route: "Pittsburgh PA → Cleveland OH",  truck: "T-811",    trailer: "STEP-53",   states: ["PA","OH"],           companyId: "blueridge", status: "Approved",           stateStatuses: [{ state: "PA", status: "Approved", color: "green" }, { state: "OH", status: "Approved", color: "green" }], startDate: "May 11 2026", lastUpdated: "May 9 2026" },
  { id: "TRIP-BR-2003", route: "Cincinnati OH → Louisville KY", truck: "T-BR-212", trailer: "FLAT-BR-45", states: ["OH","KY"],          companyId: "blueridge", status: "Filing In Progress", stateStatuses: [{ state: "OH", status: "RPA Running", color: "blue" }, { state: "KY", status: "Queued", color: "gray" }], startDate: "May 12 2026", lastUpdated: "May 10 2026" },
  { id: "TRIP-BR-2004", route: "Indianapolis IN → Detroit MI",  truck: "T-BR-313", trailer: "RGN-BR-48", states: ["IN","MI"],           companyId: "blueridge", status: "New Filing Required", stateStatuses: [{ state: "IN", status: "Need More Info", color: "orange" }, { state: "MI", status: "Need More Info", color: "orange" }], startDate: "May 14 2026", lastUpdated: "May 12 2026" },
  { id: "TRIP-BR-2005", route: "Columbus OH → Charlotte NC",    truck: "T-BR-514", trailer: "LOW-BR-52", states: ["OH","WV","VA","NC"],  companyId: "blueridge", status: "Draft",              stateStatuses: [{ state: "OH", status: "Not Started", color: "gray" }, { state: "NC", status: "Not Started", color: "gray" }], startDate: "May 17 2026", lastUpdated: "May 15 2026" },
  { id: "TRIP-BR-2006", route: "Columbus OH → Dallas TX → Los Angeles CA", truck: "T-301", trailer: "FLAT-53", states: ["OH","KY","TN","AR","TX","NM","AZ","CA"], companyId: "blueridge", status: "Partially Filed", stateStatuses: [{ state: "OH", status: "Covered by Annual Permit", color: "purple" }, { state: "KY", status: "Queued", color: "gray" }, { state: "TN", status: "Manual Filing Required", color: "gray" }, { state: "AR", status: "Manual Filing Required", color: "gray" }, { state: "TX", status: "RPA Running", color: "blue" }, { state: "NM", status: "Manual Filing Required", color: "gray" }, { state: "AZ", status: "Manual Filing Required", color: "gray" }, { state: "CA", status: "Waiting Admin Review", color: "yellow" }], startDate: "May 22 2026", lastUpdated: "May 20 2026" },
  { id: "TRIP-BR-2007", route: "Oklahoma City OK → Amarillo TX → Albuquerque NM → El Paso TX → Tucson AZ → Los Angeles CA", truck: "T-301", trailer: "RGN-55", states: ["OK","TX","NM","TX","AZ","CA"], companyId: "blueridge", status: "New Filing Required", stateStatuses: [{ state: "OK", status: "RPA Running", color: "blue" }, { state: "TX", status: "RPA Running", color: "blue" }, { state: "NM", status: "Manual Filing Required", color: "gray" }, { state: "TX", status: "RPA Running", color: "blue" }, { state: "AZ", status: "Not Started", color: "gray" }, { state: "CA", status: "Waiting Admin Review", color: "yellow" }], startDate: "May 28 2026", lastUpdated: "May 22 2026" },
  // Pacific Crane
  { id: "TRIP-PC-3001", route: "Oakland CA → Phoenix AZ",      truck: "T-700",    trailer: "RGN-60",    states: ["CA","AZ"],           companyId: "pacific",   status: "New Filing Required", stateStatuses: [{ state: "CA", status: "Tractor Mismatch", color: "orange" }, { state: "AZ", status: "Not Started", color: "gray" }], startDate: "May 16 2026", lastUpdated: "May 14 2026" },
  { id: "TRIP-PC-3002", route: "San Jose CA → Sacramento CA",  truck: "T-401",    trailer: "EXT-60",    states: ["CA"],                companyId: "pacific",   status: "Completed",          stateStatuses: [{ state: "CA", status: "Approved PDF Ready", color: "green" }], startDate: "May 19 2026", lastUpdated: "May 17 2026" },
  { id: "TRIP-PC-3003", route: "Los Angeles CA → Las Vegas NV", truck: "T-PC-302", trailer: "LOW-PC-48", states: ["CA","NV"],           companyId: "pacific",   status: "Submitted to State", stateStatuses: [{ state: "CA", status: "Submitted", color: "blue" }, { state: "NV", status: "Submitted", color: "blue" }], startDate: "May 11 2026", lastUpdated: "May 9 2026" },
  { id: "TRIP-PC-3004", route: "Portland OR → San Francisco CA", truck: "T-PC-403", trailer: "FLAT-PC-53", states: ["OR","CA"],         companyId: "pacific",   status: "Filing In Progress", stateStatuses: [{ state: "OR", status: "Queued", color: "gray" }, { state: "CA", status: "RPA Running", color: "blue" }], startDate: "May 14 2026", lastUpdated: "May 12 2026" },
  { id: "TRIP-PC-3005", route: "Seattle WA → Los Angeles CA",  truck: "T-PC-604", trailer: "STEP-PC-45", states: ["WA","OR","CA"],      companyId: "pacific",   status: "Draft",              stateStatuses: [{ state: "WA", status: "Not Started", color: "gray" }, { state: "CA", status: "Not Started", color: "gray" }], startDate: "May 20 2026", lastUpdated: "May 18 2026" },
  // Gulf Coast
  { id: "TRIP-GC-4001", route: "Corpus Christi TX → Los Angeles CA", truck: "T-909", trailer: "LOW-48", states: ["TX","NM","AZ","CA"], companyId: "gulfcoast", status: "Draft",              stateStatuses: [{ state: "TX", status: "Not Started", color: "gray" }, { state: "CA", status: "Not Started", color: "gray" }], startDate: "May 18 2026", lastUpdated: "May 16 2026" },
  { id: "TRIP-GC-4002", route: "Houston TX → New Orleans LA",  truck: "T-GC-202", trailer: "RGN-GC-55", states: ["TX","LA"],           companyId: "gulfcoast", status: "Approved",           stateStatuses: [{ state: "TX", status: "Covered by Annual Permit", color: "purple" }, { state: "LA", status: "Approved", color: "green" }], startDate: "May 8 2026", lastUpdated: "May 6 2026" },
  { id: "TRIP-GC-4003", route: "Beaumont TX → Memphis TN",     truck: "T-GC-303", trailer: "FLAT-GC-48", states: ["TX","AR","TN"],      companyId: "gulfcoast", status: "Submitted to State", stateStatuses: [{ state: "TX", status: "Submitted", color: "blue" }, { state: "TN", status: "Submitted", color: "blue" }], startDate: "May 12 2026", lastUpdated: "May 10 2026" },
  { id: "TRIP-GC-4004", route: "Dallas TX → Baton Rouge LA",   truck: "T-GC-404", trailer: "LOW-GC-52", states: ["TX","LA"],           companyId: "gulfcoast", status: "Filing In Progress", stateStatuses: [{ state: "TX", status: "RPA Running", color: "blue" }, { state: "LA", status: "Queued", color: "gray" }], startDate: "May 15 2026", lastUpdated: "May 13 2026" },
  { id: "TRIP-GC-4005", route: "Houston TX → Pensacola FL",    truck: "T-909",    trailer: "STEP-GC-48", states: ["TX","LA","MS","FL"], companyId: "gulfcoast", status: "New Filing Required", stateStatuses: [{ state: "TX", status: "Covered by Annual Permit", color: "purple" }, { state: "LA", status: "Need More Info", color: "orange" }], startDate: "May 17 2026", lastUpdated: "May 15 2026" },
  // Sierra
  { id: "TRIP-SO-5001", route: "Fresno CA → Las Vegas NV",     truck: "T-100",    trailer: "RGN-50",    states: ["CA","NV"],           companyId: "sierra",    status: "Approved",           stateStatuses: [{ state: "CA", status: "Approved", color: "green" }, { state: "NV", status: "Approved", color: "green" }], startDate: "May 6 2026", lastUpdated: "May 4 2026" },
  { id: "TRIP-SO-5002", route: "Sacramento CA → Portland OR",  truck: "T-SO-201", trailer: "LOW-60",    states: ["CA","OR"],           companyId: "sierra",    status: "Filing In Progress", stateStatuses: [{ state: "CA", status: "RPA Running", color: "blue" }, { state: "OR", status: "Queued", color: "gray" }], startDate: "May 10 2026", lastUpdated: "May 8 2026" },
  { id: "TRIP-SO-5003", route: "Los Angeles CA → Salt Lake City UT", truck: "T-SO-302", trailer: "FLAT-SO-53", states: ["CA","NV","UT"], companyId: "sierra",  status: "Submitted to State", stateStatuses: [{ state: "CA", status: "Submitted", color: "blue" }, { state: "NV", status: "Submitted", color: "blue" }, { state: "UT", status: "Submitted", color: "blue" }], startDate: "May 13 2026", lastUpdated: "May 11 2026" },
  { id: "TRIP-SO-5004", route: "Reno NV → Phoenix AZ",         truck: "T-SO-403", trailer: "STEP-SO-48", states: ["NV","AZ"],           companyId: "sierra",    status: "Draft",              stateStatuses: [{ state: "NV", status: "Not Started", color: "gray" }, { state: "AZ", status: "Not Started", color: "gray" }], startDate: "May 16 2026", lastUpdated: "May 14 2026" },
  { id: "TRIP-SO-5005", route: "Fresno CA → Boise ID",         truck: "T-100",    trailer: "RGN-SO-65", states: ["CA","OR","ID"],       companyId: "sierra",    status: "New Filing Required", stateStatuses: [{ state: "CA", status: "Need More Info", color: "orange" }, { state: "ID", status: "Not Started", color: "gray" }], startDate: "May 19 2026", lastUpdated: "May 17 2026" },
];

// ─── Annual Permits ───────────────────────────────────────────────────────────

export const initialAnnualPermits: AnnualPermit[] = [
  // Lone Star
  { id: "TX-ANN-LS-88421", company: "Lone Star Heavy Haul LLC", companyId: "lonestar",  truck: "T-104",    trailer: "RGN-55",    state: "TX", type: "Oversize+Overweight", validFrom: "Jan 1 2026", validUntil: "Dec 31 2026", coverageLimits: "160k lbs, 14'6 height, 13' width", status: "Active",        color: "green" },
  { id: "CA-ANN-LS-44192", company: "Lone Star Heavy Haul LLC", companyId: "lonestar",  truck: "T-205",    trailer: "STEP-48",   state: "CA", type: "Overweight",           validFrom: "Jan 1 2026", validUntil: "Dec 31 2026", coverageLimits: "120k lbs, 12' width",              status: "Active",        color: "green" },
  { id: "TX-ANN-LS-55710", company: "Lone Star Heavy Haul LLC", companyId: "lonestar",  truck: "T-205",    trailer: "STEP-48",   state: "TX", type: "Oversize",             validFrom: "Jan 1 2025", validUntil: "Dec 31 2025", coverageLimits: "12' width",                        status: "Expired",       color: "red" },
  // Blue Ridge
  { id: "TX-ANN-BR-55710", company: "Blue Ridge Transport Inc.", companyId: "blueridge", truck: "T-301",    trailer: "FLAT-53",   state: "TX", type: "Oversize",             validFrom: "Feb 1 2026", validUntil: "Jan 31 2027", coverageLimits: "14' height, 12' width",            status: "Active",        color: "green" },
  { id: "OH-ANN-BR-22344", company: "Blue Ridge Transport Inc.", companyId: "blueridge", truck: "T-811",    trailer: "STEP-53",   state: "OH", type: "Overweight",           validFrom: "Jan 1 2026", validUntil: "Dec 31 2026", coverageLimits: "130k lbs",                         status: "Active",        color: "green" },
  { id: "KY-ANN-BR-66102", company: "Blue Ridge Transport Inc.", companyId: "blueridge", truck: "T-BR-212", trailer: "FLAT-BR-45", state: "KY", type: "Oversize",           validFrom: "Mar 1 2026", validUntil: "Feb 28 2027", coverageLimits: "14' height",                       status: "Expiring Soon", color: "yellow" },
  // Pacific Crane
  { id: "CA-ANN-PC-88901", company: "Pacific Crane Movers",     companyId: "pacific",   truck: "T-700",    trailer: "LOW-PC-48", state: "CA", type: "Oversize+Overweight", validFrom: "Apr 1 2026", validUntil: "Mar 31 2027", coverageLimits: "160k lbs, 14'6 height",            status: "Active",        color: "green" },
  { id: "NV-ANN-PC-33215", company: "Pacific Crane Movers",     companyId: "pacific",   truck: "T-401",    trailer: "EXT-60",    state: "NV", type: "Oversize",             validFrom: "Jan 1 2026", validUntil: "Dec 31 2026", coverageLimits: "14' height, 13' width",            status: "Active",        color: "green" },
  { id: "CA-ANN-PC-77782", company: "Pacific Crane Movers",     companyId: "pacific",   truck: "T-PC-302", trailer: "RGN-60",    state: "CA", type: "Overweight",           validFrom: "May 1 2026", validUntil: "Apr 30 2027", coverageLimits: "140k lbs",                         status: "Active",        color: "green" },
  // Gulf Coast
  { id: "TX-ANN-GC-90218", company: "Gulf Coast Haulers",       companyId: "gulfcoast", truck: "T-909",    trailer: "FLAT-GC-48", state: "TX", type: "Overweight",          validFrom: "May 1 2026", validUntil: "Apr 30 2027", coverageLimits: "155k lbs",                         status: "Active",        color: "green" },
  { id: "TX-ANN-GC-11124", company: "Gulf Coast Haulers",       companyId: "gulfcoast", truck: "T-GC-202", trailer: "RGN-GC-55", state: "TX", type: "Oversize+Overweight", validFrom: "Jan 1 2026", validUntil: "Dec 31 2026", coverageLimits: "160k lbs, 13' width",              status: "Active",        color: "green" },
  { id: "LA-ANN-GC-44892", company: "Gulf Coast Haulers",       companyId: "gulfcoast", truck: "T-GC-303", trailer: "LOW-48",    state: "LA", type: "Oversize",             validFrom: "Feb 1 2026", validUntil: "Jan 31 2027", coverageLimits: "14' height",                       status: "Expiring Soon", color: "yellow" },
  // Sierra
  { id: "CA-ANN-SO-11873", company: "Sierra Oversize Logistics", companyId: "sierra",   truck: "T-100",    trailer: "RGN-50",    state: "CA", type: "Oversize",             validFrom: "Jan 1 2026", validUntil: "Dec 31 2026", coverageLimits: "Route restricted",                 status: "Needs Review",  color: "orange" },
  { id: "NV-ANN-SO-55512", company: "Sierra Oversize Logistics", companyId: "sierra",   truck: "T-SO-201", trailer: "LOW-60",    state: "NV", type: "Overweight",           validFrom: "Mar 1 2026", validUntil: "Feb 28 2027", coverageLimits: "135k lbs",                         status: "Active",        color: "green" },
  { id: "CA-ANN-SO-22781", company: "Sierra Oversize Logistics", companyId: "sierra",   truck: "T-SO-302", trailer: "FLAT-SO-53", state: "CA", type: "Oversize",            validFrom: "Apr 1 2026", validUntil: "Mar 31 2027", coverageLimits: "13' width, 14' height",            status: "Active",        color: "green" },
];

// ─── Tractors ─────────────────────────────────────────────────────────────────

const ax3 = (s1: string, s2: string): AxleInfo[] => [
  { weight: "12,000", spacing: "0' 0\"" }, { weight: "17,000", spacing: s1 }, { weight: "17,000", spacing: s2 },
];
const ax3h = (s1: string, s2: string): AxleInfo[] => [
  { weight: "13,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: s1 }, { weight: "20,000", spacing: s2 },
];

export const initialTractors: Equipment[] = [
  // Lone Star (5)
  { id: "T-104",    year: "2022", make: "2022 Peterbilt 389",          plate: "TX plate KJ9218",   licenseState: "TX", vin: "1XPXD49X1ND784221", status: "Active",           mpg: "6.5", companyId: "lonestar",  axles: ax3("14' 2\"", "4' 6\"") },
  { id: "T-205",    year: "2021", make: "2021 Freightliner Cascadia",  plate: "CA plate 8TRK452",  licenseState: "CA", vin: "1FUJGBDV9MLGM2910", status: "Active",           mpg: "7.0", companyId: "lonestar",  axles: ax3("15' 0\"", "4' 6\"") },
  { id: "T-612",    year: "2024", make: "2024 Freightliner 122SD",     plate: "TX plate TX7344",   licenseState: "TX", vin: "1FUJG5DY8NLHK8812", status: "Active",           mpg: "6.3", companyId: "lonestar",  axles: ax3h("15' 8\"", "4' 6\"") },
  { id: "T-502",    year: "2019", make: "2019 Volvo VNL",              plate: "TX plate TX5521",   licenseState: "TX", vin: "4V4NC9EH3KN207401", status: "Maintenance",      mpg: "6.0", companyId: "lonestar",  axles: ax3("14' 0\"", "4' 6\"") },
  { id: "T-415",    year: "2023", make: "2023 International LT625",    plate: "TX plate TX4415",   licenseState: "TX", vin: "3HSDKSJR8MN551102", status: "Active",           mpg: "6.7", companyId: "lonestar",  axles: ax3("14' 6\"", "4' 6\"") },
  // Blue Ridge (5)
  { id: "T-301",    year: "2020", make: "2020 Kenworth W900",          plate: "TX plate TX8842",   licenseState: "TX", vin: "1NKWX0TX0LJ410882", status: "Active",           mpg: "6.2", companyId: "blueridge", axles: ax3h("16' 0\"", "4' 6\"") },
  { id: "T-811",    year: "2020", make: "2020 International LT",       plate: "CA plate CA8841",   licenseState: "CA", vin: "3HSDJSJR7LN544102", status: "Active",           mpg: "6.5", companyId: "blueridge", axles: ax3("14' 0\"", "4' 6\"") },
  { id: "T-BR-212", year: "2022", make: "2022 Peterbilt 389",          plate: "OH plate OH7723",   licenseState: "OH", vin: "1XPBD49X3NN512884", status: "Active",           mpg: "6.4", companyId: "blueridge", axles: ax3("14' 4\"", "4' 6\"") },
  { id: "T-BR-313", year: "2021", make: "2021 Kenworth W900L",         plate: "OH plate OH9912",   licenseState: "OH", vin: "1NKWX4TX8MJ811003", status: "Active",           mpg: "6.1", companyId: "blueridge", axles: ax3h("16' 2\"", "4' 6\"") },
  { id: "T-BR-514", year: "2019", make: "2019 Mack Pinnacle",          plate: "OH plate OH5514",   licenseState: "OH", vin: "1M1AN07Y3KN118804", status: "Maintenance",      mpg: "5.9", companyId: "blueridge", axles: ax3("14' 0\"", "4' 6\"") },
  // Pacific Crane (5)
  { id: "T-401",    year: "2023", make: "2023 Peterbilt 579",          plate: "CA plate CA7721",   licenseState: "CA", vin: "2NP3LK0X7PM642318", status: "Active",           mpg: "7.2", companyId: "pacific",   axles: ax3("14' 6\"", "4' 6\"") },
  { id: "T-700",    year: "2022", make: "2022 Mack Anthem",            plate: "CA plate CA3309",   licenseState: "CA", vin: "1M1AN07Y5NM002201", status: "Active",           mpg: "6.8", companyId: "pacific",   axles: ax3h("15' 4\"", "4' 6\"") },
  { id: "T-PC-302", year: "2022", make: "2022 Kenworth T680",          plate: "CA plate CA3302",   licenseState: "CA", vin: "1NKZX4TX9NJ990128", status: "Active",           mpg: "7.0", companyId: "pacific",   axles: ax3("14' 8\"", "4' 6\"") },
  { id: "T-PC-403", year: "2021", make: "2021 Freightliner New Cascadia", plate: "CA plate CA4403", licenseState: "CA", vin: "3AKJGJDRXMSMU5501", status: "Active",          mpg: "7.1", companyId: "pacific",   axles: ax3("15' 2\"", "4' 6\"") },
  { id: "T-PC-604", year: "2020", make: "2020 Volvo VNL860",           plate: "CA plate CA6604",   licenseState: "CA", vin: "4V4NC9TH2LN321044", status: "Needs Inspection", mpg: "6.6", companyId: "pacific",   axles: ax3h("15' 0\"", "4' 6\"") },
  // Gulf Coast (5)
  { id: "T-909",    year: "2021", make: "2021 Western Star 4900",      plate: "TX plate TX9918",   licenseState: "TX", vin: "5KJJAJBR3MPGX3812", status: "Active",           mpg: "5.8", companyId: "gulfcoast", axles: ax3h("16' 6\"", "4' 6\"") },
  { id: "T-GC-202", year: "2022", make: "2022 Peterbilt 389",          plate: "TX plate TX2202",   licenseState: "TX", vin: "1XPXD49X5NN884412", status: "Active",           mpg: "6.4", companyId: "gulfcoast", axles: ax3("14' 2\"", "4' 6\"") },
  { id: "T-GC-303", year: "2020", make: "2020 Kenworth W900",          plate: "TX plate TX3303",   licenseState: "TX", vin: "1NKWX0TX2LJ881203", status: "Active",           mpg: "6.0", companyId: "gulfcoast", axles: ax3h("16' 0\"", "4' 6\"") },
  { id: "T-GC-404", year: "2023", make: "2023 Freightliner 122SD",     plate: "TX plate TX4404",   licenseState: "TX", vin: "1FUJG5DY9PMHK3310", status: "Active",           mpg: "6.5", companyId: "gulfcoast", axles: ax3("15' 4\"", "4' 6\"") },
  { id: "T-GC-505", year: "2019", make: "2019 Mack Granite",           plate: "TX plate TX5505",   licenseState: "TX", vin: "1M2AX13C5KM000505", status: "Maintenance",      mpg: "5.7", companyId: "gulfcoast", axles: ax3("13' 8\"", "4' 6\"") },
  // Sierra Oversize (5)
  { id: "T-100",    year: "2018", make: "2018 Kenworth T880",          plate: "CA plate CA1102",   licenseState: "CA", vin: "1NKZX4TX7JJ214809", status: "Needs Inspection", mpg: "5.9", companyId: "sierra",    axles: ax3h("15' 0\"", "4' 6\"") },
  { id: "T-SO-201", year: "2022", make: "2022 Peterbilt 567",          plate: "CA plate CA2201",   licenseState: "CA", vin: "1XPXD49X1NJ774401", status: "Active",           mpg: "6.6", companyId: "sierra",    axles: ax3("14' 6\"", "4' 6\"") },
  { id: "T-SO-302", year: "2021", make: "2021 Western Star 4900SF",    plate: "CA plate CA3302",   licenseState: "CA", vin: "5KJJAJBR5MLNN0102", status: "Active",           mpg: "6.2", companyId: "sierra",    axles: ax3h("15' 6\"", "4' 6\"") },
  { id: "T-SO-403", year: "2022", make: "2022 Kenworth W900B",         plate: "NV plate NV4403",   licenseState: "NV", vin: "1NKWX4TX4NJ441003", status: "Active",           mpg: "6.0", companyId: "sierra",    axles: ax3("14' 8\"", "4' 6\"") },
  { id: "T-SO-504", year: "2020", make: "2020 International HX615",    plate: "CA plate CA5504",   licenseState: "CA", vin: "3HSDJSJR2LN554504", status: "Maintenance",      mpg: "5.8", companyId: "sierra",    axles: ax3("14' 0\"", "4' 6\"") },
];

// ─── Trailers ─────────────────────────────────────────────────────────────────

const tra2 = (): AxleInfo[] => [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }];
const tra3 = (): AxleInfo[] => [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }];
const tra4 = (): AxleInfo[] => [{ weight: "20,000", spacing: "0' 0\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }, { weight: "20,000", spacing: "4' 6\"" }];

export const initialTrailers: Equipment[] = [
  // Lone Star (5)
  { id: "RGN-55",    year: "2020", make: "2020 Fontaine RGN",           length: "55ft", plate: "TX plate 77B-4412", licenseState: "TX", vin: "FNT2020RGN55001A",  serialNumber: "FNT2020RGN55001",  type: "Lowboy/RGN",  status: "Active",      companyId: "lonestar",  axles: tra4() },
  { id: "STEP-48",   year: "2021", make: "2021 Dorsey Step Deck",       length: "48ft", plate: "CA plate 44T-9912", licenseState: "CA", vin: "DOR2021STP48992B",  serialNumber: "DOR2021STP48992",  type: "Step Deck",   status: "Active",      companyId: "lonestar",  axles: tra2() },
  { id: "FLAT-48",   year: "2023", make: "2023 Reitnouer Flatbed",      length: "48ft", plate: "TX plate 91F-5510", licenseState: "TX", vin: "REI2023FLT48551H",  serialNumber: "REI2023FLT48551",  type: "Flatbed",     status: "Active",      companyId: "lonestar",  axles: tra2() },
  { id: "RGN-LS-42", year: "2022", make: "2022 Goldhofer RGN",          length: "42ft", plate: "TX plate LS7721",  licenseState: "TX", vin: "GHF2022RGN42772A",  serialNumber: "GHF2022RGN42772",  type: "RGN",         status: "Active",      companyId: "lonestar",  axles: tra3() },
  { id: "STEP-LS-35",year: "2022", make: "2022 Talbert Step Deck",      length: "35ft", plate: "TX plate LS3350",  licenseState: "TX", vin: "TAL2022STP35335A",  serialNumber: "TAL2022STP35335",  type: "Step Deck",   status: "Active",      companyId: "lonestar",  axles: tra2() },
  // Blue Ridge (5)
  { id: "FLAT-53",   year: "2019", make: "2019 Utility Flatbed",        length: "53ft", plate: "TX plate 11F-8831", licenseState: "TX", vin: "UTL2019FLT53118C",  serialNumber: "UTL2019FLT53118",  type: "Flatbed",     status: "Active",      companyId: "blueridge", axles: tra2() },
  { id: "STEP-53",   year: "2018", make: "2018 Great Dane Step Deck",   length: "53ft", plate: "TX plate 31S-9001", licenseState: "TX", vin: "GRD2018STP53900I",  serialNumber: "GRD2018STP53900",  type: "Step Deck",   status: "Maintenance", companyId: "blueridge", axles: tra2() },
  { id: "RGN-BR-48", year: "2021", make: "2021 Fontaine Lowboy",        length: "48ft", plate: "OH plate BR4801",  licenseState: "OH", vin: "FNT2021LOW48480A",  serialNumber: "FNT2021LOW48480",  type: "Lowboy/RGN",  status: "Active",      companyId: "blueridge", axles: tra3() },
  { id: "FLAT-BR-45",year: "2022", make: "2022 Doepker Flatbed",        length: "45ft", plate: "OH plate BR4501",  licenseState: "OH", vin: "DPK2022FLT45450A",  serialNumber: "DPK2022FLT45450",  type: "Flatbed",     status: "Active",      companyId: "blueridge", axles: tra2() },
  { id: "LOW-BR-52", year: "2020", make: "2020 XL Specialized Lowboy",  length: "52ft", plate: "OH plate BR5201",  licenseState: "OH", vin: "XLS2020LOW52520A",  serialNumber: "XLS2020LOW52520",  type: "Lowboy",      status: "Active",      companyId: "blueridge", axles: tra3() },
  // Pacific Crane (5)
  { id: "RGN-60",    year: "2022", make: "2022 Trail King RGN",         length: "60ft", plate: "CA plate 91R-7812", licenseState: "CA", vin: "TRK2022RGN60781D",  serialNumber: "TRK2022RGN60781",  type: "RGN",         status: "Active",      companyId: "pacific",   axles: tra4() },
  { id: "EXT-60",    year: "2021", make: "2021 Faymonville Extendable", length: "60ft", plate: "CA plate 28E-8842", licenseState: "CA", vin: "FAY2021EXT60884F",  serialNumber: "FAY2021EXT60884",  type: "Extendable",  status: "Active",      companyId: "pacific",   axles: tra4() },
  { id: "LOW-PC-48", year: "2021", make: "2021 Goldhofer Lowboy",       length: "48ft", plate: "CA plate PC4801",  licenseState: "CA", vin: "GHF2021LOW48480B",  serialNumber: "GHF2021LOW48480",  type: "Lowboy",      status: "Active",      companyId: "pacific",   axles: tra3() },
  { id: "FLAT-PC-53",year: "2022", make: "2022 Utility Flatbed",        length: "53ft", plate: "CA plate PC5301",  licenseState: "CA", vin: "UTL2022FLT53530B",  serialNumber: "UTL2022FLT53530",  type: "Flatbed",     status: "Active",      companyId: "pacific",   axles: tra2() },
  { id: "STEP-PC-45",year: "2020", make: "2020 Talbert Step Deck",      length: "45ft", plate: "CA plate PC4501",  licenseState: "CA", vin: "TAL2020STP45450B",  serialNumber: "TAL2020STP45450",  type: "Step Deck",   status: "Maintenance", companyId: "pacific",   axles: tra2() },
  // Gulf Coast (5)
  { id: "LOW-48",    year: "2020", make: "2020 XL Specialized Lowboy",  length: "48ft", plate: "TX plate 19L-6611", licenseState: "TX", vin: "XLS2020LOW48661E",  serialNumber: "XLS2020LOW48661",  type: "Lowboy",      status: "Active",      companyId: "gulfcoast", axles: tra3() },
  { id: "RGN-GC-55", year: "2021", make: "2021 Fontaine RGN",           length: "55ft", plate: "TX plate GC5501",  licenseState: "TX", vin: "FNT2021RGN55550C",  serialNumber: "FNT2021RGN55550",  type: "RGN",         status: "Active",      companyId: "gulfcoast", axles: tra4() },
  { id: "FLAT-GC-48",year: "2022", make: "2022 Reitnouer Flatbed",      length: "48ft", plate: "TX plate GC4801",  licenseState: "TX", vin: "REI2022FLT48480C",  serialNumber: "REI2022FLT48480",  type: "Flatbed",     status: "Active",      companyId: "gulfcoast", axles: tra2() },
  { id: "STEP-GC-48",year: "2020", make: "2020 Dorsey Step Deck",       length: "48ft", plate: "TX plate GC4802",  licenseState: "TX", vin: "DOR2020STP48802C",  serialNumber: "DOR2020STP48802",  type: "Step Deck",   status: "Active",      companyId: "gulfcoast", axles: tra2() },
  { id: "LOW-GC-52", year: "2021", make: "2021 XL Specialized Lowboy",  length: "52ft", plate: "TX plate GC5201",  licenseState: "TX", vin: "XLS2021LOW52520C",  serialNumber: "XLS2021LOW52520",  type: "Lowboy",      status: "Active",      companyId: "gulfcoast", axles: tra3() },
  // Sierra (5)
  { id: "RGN-50",    year: "2019", make: "2019 Talbert RGN",            length: "50ft", plate: "CA plate 41R-7732", licenseState: "CA", vin: "TAL2019RGN50773G",  serialNumber: "TAL2019RGN50773",  type: "RGN",         status: "Active",      companyId: "sierra",    axles: tra3() },
  { id: "LOW-60",    year: "2022", make: "2022 Aspen Lowboy",           length: "60ft", plate: "CA plate 77L-3321", licenseState: "CA", vin: "ASP2022LOW60332J",  serialNumber: "ASP2022LOW60332",  type: "Lowboy",      status: "Needs Inspection", companyId: "sierra", axles: tra4() },
  { id: "FLAT-SO-53",year: "2021", make: "2021 Utility Flatbed",        length: "53ft", plate: "CA plate SO5301",  licenseState: "CA", vin: "UTL2021FLT53530D",  serialNumber: "UTL2021FLT53530",  type: "Flatbed",     status: "Active",      companyId: "sierra",    axles: tra2() },
  { id: "STEP-SO-48",year: "2022", make: "2022 Great Dane Step Deck",   length: "48ft", plate: "NV plate SO4801",  licenseState: "NV", vin: "GRD2022STP48480D",  serialNumber: "GRD2022STP48480",  type: "Step Deck",   status: "Active",      companyId: "sierra",    axles: tra2() },
  { id: "RGN-SO-65", year: "2020", make: "2020 Goldhofer RGN",          length: "65ft", plate: "CA plate SO6501",  licenseState: "CA", vin: "GHF2020RGN65650D",  serialNumber: "GHF2020RGN65650",  type: "RGN",         status: "Active",      companyId: "sierra",    axles: tra4() },
];

// ─── RPA Jobs ─────────────────────────────────────────────────────────────────

export const initialRPAJobs: RPAJob[] = [
  // Lone Star
  { id: "RPA-LS-2044", state: "CA", tripId: "TRIP-LS-1001", adapter: "CaliforniaPortalAdapter", status: "Waiting Admin Review", color: "yellow", currentStep: "Review Screen Captured", lastUpdated: "May 8 2026",  companyId: "lonestar" },
  { id: "RPA-LS-2045", state: "TX", tripId: "TRIP-LS-1003", adapter: "TexasPortalAdapter",      status: "Submitted",            color: "blue",   currentStep: "Confirmation Captured",  lastUpdated: "May 9 2026",  companyId: "lonestar" },
  { id: "RPA-LS-2046", state: "CA", tripId: "TRIP-LS-1003", adapter: "CaliforniaPortalAdapter", status: "Running",              color: "blue",   currentStep: "Filling Load Info",      lastUpdated: "May 10 2026", companyId: "lonestar" },
  // Blue Ridge
  { id: "RPA-BR-2047", state: "OH", tripId: "TRIP-BR-2001", adapter: "OhioPortalAdapter",       status: "Submitted",            color: "blue",   currentStep: "Confirmation Captured",  lastUpdated: "May 8 2026",  companyId: "blueridge" },
  { id: "RPA-BR-2048", state: "TX", tripId: "TRIP-BR-2001", adapter: "TexasPortalAdapter",      status: "Failed",               color: "red",    currentStep: "Portal Timeout",         lastUpdated: "May 9 2026",  companyId: "blueridge" },
  { id: "RPA-BR-2049", state: "KY", tripId: "TRIP-BR-2003", adapter: "KentuckyPortalAdapter",   status: "Queued",               color: "gray",   currentStep: "Waiting Worker",         lastUpdated: "May 10 2026", companyId: "blueridge" },
  // Pacific Crane
  { id: "RPA-PC-2050", state: "CA", tripId: "TRIP-PC-3004", adapter: "CaliforniaPortalAdapter", status: "Running",              color: "blue",   currentStep: "Filling Form",           lastUpdated: "May 10 2026", companyId: "pacific" },
  { id: "RPA-PC-2051", state: "CA", tripId: "TRIP-PC-3001", adapter: "CaliforniaPortalAdapter", status: "Waiting Admin Review", color: "yellow", currentStep: "Form Filled",            lastUpdated: "May 8 2026",  companyId: "pacific" },
  { id: "RPA-PC-2052", state: "OR", tripId: "TRIP-PC-3004", adapter: "OregonPortalAdapter",     status: "Queued",               color: "gray",   currentStep: "Waiting Worker",         lastUpdated: "May 10 2026", companyId: "pacific" },
  // Gulf Coast
  { id: "RPA-GC-2053", state: "TX", tripId: "TRIP-GC-4003", adapter: "TexasPortalAdapter",      status: "Submitted",            color: "blue",   currentStep: "Confirmation Captured",  lastUpdated: "May 8 2026",  companyId: "gulfcoast" },
  { id: "RPA-GC-2054", state: "TX", tripId: "TRIP-GC-4004", adapter: "TexasPortalAdapter",      status: "Running",              color: "blue",   currentStep: "Filling Load Info",      lastUpdated: "May 9 2026",  companyId: "gulfcoast" },
  { id: "RPA-GC-2055", state: "LA", tripId: "TRIP-GC-4004", adapter: "LouisianaPortalAdapter",  status: "Queued",               color: "gray",   currentStep: "Waiting Worker",         lastUpdated: "May 10 2026", companyId: "gulfcoast" },
  // Sierra
  { id: "RPA-SO-2056", state: "CA", tripId: "TRIP-SO-5002", adapter: "CaliforniaPortalAdapter",  status: "Running",              color: "blue",   currentStep: "Navigating Portal",      lastUpdated: "May 10 2026", companyId: "sierra" },
  { id: "RPA-SO-2057", state: "OR", tripId: "TRIP-SO-5002", adapter: "OregonPortalAdapter",      status: "Queued",               color: "gray",   currentStep: "Waiting Worker",         lastUpdated: "May 10 2026", companyId: "sierra" },
  { id: "RPA-SO-2058", state: "CA", tripId: "TRIP-SO-5003", adapter: "CaliforniaPortalAdapter",  status: "Submitted",            color: "blue",   currentStep: "Confirmation Captured",  lastUpdated: "May 9 2026",  companyId: "sierra" },
  // Lone Star — new RPA states
  { id: "RPA-LS-2059", state: "FL", tripId: "TRIP-LS-1002", adapter: "FloridaPortalAdapter",     status: "Submitted",            color: "blue",   currentStep: "Confirmation Captured",  lastUpdated: "May 11 2026", companyId: "lonestar" },
  { id: "RPA-LS-2060", state: "OK", tripId: "TRIP-LS-1002", adapter: "OklahomaPortalAdapter",    status: "Running",              color: "blue",   currentStep: "Filling Form",           lastUpdated: "May 11 2026", companyId: "lonestar" },
  { id: "RPA-LS-2061", state: "IL", tripId: "TRIP-LS-1003", adapter: "IllinoisPortalAdapter",    status: "Queued",               color: "gray",   currentStep: "Waiting Worker",         lastUpdated: "May 11 2026", companyId: "lonestar" },
  { id: "RPA-LS-2062", state: "WA", tripId: "TRIP-LS-1001", adapter: "WashingtonPortalAdapter",  status: "Running",              color: "blue",   currentStep: "Navigating Portal",      lastUpdated: "May 12 2026", companyId: "lonestar" },
  { id: "RPA-LS-2063", state: "OH", tripId: "TRIP-LS-1002", adapter: "OhioPortalAdapter",        status: "Submitted",            color: "blue",   currentStep: "Confirmation Captured",  lastUpdated: "May 12 2026", companyId: "lonestar" },
  // Blue Ridge — new RPA states
  { id: "RPA-BR-2064", state: "FL", tripId: "TRIP-BR-2002", adapter: "FloridaPortalAdapter",     status: "Queued",               color: "gray",   currentStep: "Waiting Worker",         lastUpdated: "May 12 2026", companyId: "blueridge" },
  { id: "RPA-BR-2065", state: "WA", tripId: "TRIP-BR-2003", adapter: "WashingtonPortalAdapter",  status: "Running",              color: "blue",   currentStep: "Filling Load Info",      lastUpdated: "May 12 2026", companyId: "blueridge" },
  { id: "RPA-BR-2066", state: "IL", tripId: "TRIP-BR-2001", adapter: "IllinoisPortalAdapter",    status: "Waiting Admin Review", color: "yellow", currentStep: "Review Screen Captured", lastUpdated: "May 12 2026", companyId: "blueridge" },
  // Gulf Coast — new RPA states
  { id: "RPA-GC-2067", state: "FL", tripId: "TRIP-GC-4001", adapter: "FloridaPortalAdapter",     status: "Submitted",            color: "blue",   currentStep: "Confirmation Captured",  lastUpdated: "May 11 2026", companyId: "gulfcoast" },
  { id: "RPA-GC-2068", state: "OK", tripId: "TRIP-GC-4002", adapter: "OklahomaPortalAdapter",    status: "Running",              color: "blue",   currentStep: "Filling Form",           lastUpdated: "May 11 2026", companyId: "gulfcoast" },
  // Pacific Crane — new RPA states
  { id: "RPA-PC-2069", state: "WA", tripId: "TRIP-PC-3003", adapter: "WashingtonPortalAdapter",  status: "Submitted",            color: "blue",   currentStep: "Confirmation Captured",  lastUpdated: "May 12 2026", companyId: "pacific" },
  { id: "RPA-PC-2070", state: "OH", tripId: "TRIP-PC-3002", adapter: "OhioPortalAdapter",        status: "Running",              color: "blue",   currentStep: "Filling Load Info",      lastUpdated: "May 12 2026", companyId: "pacific" },
  // Sierra — new RPA states
  { id: "RPA-SO-2071", state: "FL", tripId: "TRIP-SO-5001", adapter: "FloridaPortalAdapter",     status: "Queued",               color: "gray",   currentStep: "Waiting Worker",         lastUpdated: "May 12 2026", companyId: "sierra" },
  { id: "RPA-SO-2072", state: "IL", tripId: "TRIP-SO-5003", adapter: "IllinoisPortalAdapter",    status: "Running",              color: "blue",   currentStep: "Navigating Portal",      lastUpdated: "May 12 2026", companyId: "sierra" },
];

// ─── Documents ────────────────────────────────────────────────────────────────

export const initialDocuments: Document[] = [
  // Lone Star
  { id: "LS-1", name: "texas-annual-permit-TX-ANN-LS-88421.pdf",  type: "pdf",   companyId: "lonestar",  docType: "Annual Permit",    status: "Active",    uploadDate: "Jan 3 2026" },
  { id: "LS-2", name: "california-review-screen-RPA-LS-2044.png", type: "image", companyId: "lonestar",  docType: "RPA Screenshot",   status: "Available", uploadDate: "May 8 2026" },
  { id: "LS-3", name: "request-summary-TRIP-LS-1001.pdf",         type: "pdf",   companyId: "lonestar",  docType: "Trip Summary",     status: "Available", uploadDate: "May 8 2026" },
  { id: "LS-4", name: "insurance-certificate-lonestar.pdf",       type: "pdf",   companyId: "lonestar",  docType: "Insurance",        status: "Active",    uploadDate: "Jan 1 2026" },
  // Blue Ridge
  { id: "BR-1", name: "ohio-permit-TRIP-BR-2001.pdf",             type: "pdf",   companyId: "blueridge", docType: "State Permit",     status: "Available", uploadDate: "May 8 2026" },
  { id: "BR-2", name: "rpa-trace-RPA-BR-2048.zip",               type: "zip",   companyId: "blueridge", docType: "RPA Trace",        status: "Available", uploadDate: "May 9 2026" },
  { id: "BR-3", name: "request-summary-TRIP-BR-2002.pdf",        type: "pdf",   companyId: "blueridge", docType: "Trip Summary",     status: "Available", uploadDate: "May 9 2026" },
  { id: "BR-4", name: "insurance-certificate-blueridge.pdf",     type: "pdf",   companyId: "blueridge", docType: "Insurance",        status: "Active",    uploadDate: "Jan 1 2026" },
  // Pacific Crane
  { id: "PC-1", name: "california-approved-permit-TRIP-PC-3002.pdf", type: "pdf", companyId: "pacific", docType: "State Permit",     status: "Available", uploadDate: "May 17 2026" },
  { id: "PC-2", name: "rpa-screenshot-RPA-PC-2051.png",          type: "image", companyId: "pacific",   docType: "RPA Screenshot",   status: "Available", uploadDate: "May 8 2026" },
  { id: "PC-3", name: "request-summary-TRIP-PC-3003.pdf",        type: "pdf",   companyId: "pacific",   docType: "Trip Summary",     status: "Available", uploadDate: "May 9 2026" },
  { id: "PC-4", name: "insurance-certificate-pacific.pdf",       type: "pdf",   companyId: "pacific",   docType: "Insurance",        status: "Active",    uploadDate: "Jan 1 2026" },
  // Gulf Coast
  { id: "GC-1", name: "texas-permit-TRIP-GC-4002.pdf",           type: "pdf",   companyId: "gulfcoast", docType: "State Permit",     status: "Available", uploadDate: "May 6 2026" },
  { id: "GC-2", name: "rpa-trace-RPA-GC-2054.zip",               type: "zip",   companyId: "gulfcoast", docType: "RPA Trace",        status: "Available", uploadDate: "May 9 2026" },
  { id: "GC-3", name: "request-summary-TRIP-GC-4003.pdf",        type: "pdf",   companyId: "gulfcoast", docType: "Trip Summary",     status: "Available", uploadDate: "May 10 2026" },
  { id: "GC-4", name: "insurance-certificate-gulfcoast.pdf",     type: "pdf",   companyId: "gulfcoast", docType: "Insurance",        status: "Active",    uploadDate: "Jan 1 2026" },
  // Sierra
  { id: "SO-1", name: "california-approved-permit-TRIP-SO-5001.pdf", type: "pdf", companyId: "sierra",  docType: "State Permit",     status: "Available", uploadDate: "May 4 2026" },
  { id: "SO-2", name: "nevada-permit-TRIP-SO-5001.pdf",           type: "pdf",   companyId: "sierra",    docType: "State Permit",     status: "Available", uploadDate: "May 4 2026" },
  { id: "SO-3", name: "request-summary-TRIP-SO-5002.pdf",         type: "pdf",   companyId: "sierra",    docType: "Trip Summary",     status: "Available", uploadDate: "May 8 2026" },
  { id: "SO-4", name: "insurance-certificate-sierra.pdf",         type: "pdf",   companyId: "sierra",    docType: "Insurance",        status: "Active",    uploadDate: "Jan 1 2026" },
];

// ─── AI Routes ────────────────────────────────────────────────────────────────

export const initialAIRoutes: AIRoute[] = [
  { tripId: "TRIP-LS-1001", route: "Houston→Fresno",       confidence: "87%", status: "Human Review Required",  color: "yellow" },
  { tripId: "TRIP-LS-1002", route: "Dallas→Austin",        confidence: "94%", status: "Ready",                  color: "green" },
  { tripId: "TRIP-LS-1003", route: "San Antonio→Sacramento", confidence: "82%", status: "Human Review Required", color: "yellow" },
  { tripId: "TRIP-LS-1005", route: "Corpus Christi→Los Angeles", confidence: "76%", status: "Needs Review",    color: "orange" },
  { tripId: "TRIP-BR-2001", route: "Columbus→Nashville",   confidence: "91%", status: "Ready",                  color: "green" },
  { tripId: "TRIP-BR-2003", route: "Cincinnati→Louisville",confidence: "88%", status: "Human Review Required",  color: "yellow" },
  { tripId: "TRIP-PC-3001", route: "Oakland→Phoenix",      confidence: "84%", status: "Human Review Required",  color: "yellow" },
  { tripId: "TRIP-PC-3002", route: "San Jose→Sacramento",  confidence: "96%", status: "Published",              color: "green" },
  { tripId: "TRIP-PC-3004", route: "Portland→San Francisco", confidence: "79%", status: "Needs Review",         color: "orange" },
  { tripId: "TRIP-GC-4001", route: "Corpus Christi→Los Angeles", confidence: "—", status: "Not Started",       color: "gray" },
  { tripId: "TRIP-GC-4003", route: "Beaumont→Memphis",     confidence: "85%", status: "Human Review Required",  color: "yellow" },
  { tripId: "TRIP-SO-5001", route: "Fresno→Las Vegas",     confidence: "93%", status: "Published",              color: "green" },
  { tripId: "TRIP-SO-5002", route: "Sacramento→Portland",  confidence: "81%", status: "Human Review Required",  color: "yellow" },
];

// ─── Notifications ────────────────────────────────────────────────────────────

export const initialNotifications: Notification[] = [
  { id: "N-001", title: "Permit Expiring Soon",    message: "KY-ANN-BR-66102 expires Feb 28, 2027 — renew before it lapses.", type: "warning", link: "/annual-permits", read: false, timestamp: "May 4, 08:15 AM" },
  { id: "N-002", title: "RPA Job Failed",          message: "RPA-BR-2048 failed on TX portal — portal timeout. Manual review needed.", type: "error", link: "/rpa-jobs", read: false, timestamp: "May 4, 09:30 AM" },
  { id: "N-003", title: "Waiting Admin Review",    message: "RPA-LS-2044 needs your review on the CA portal.", type: "warning", link: "/rpa-jobs", read: false, timestamp: "May 8, 11:00 AM" },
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
