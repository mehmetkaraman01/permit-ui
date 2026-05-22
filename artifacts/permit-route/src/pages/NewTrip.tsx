import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useLoadScript, GoogleMap, Polyline, Marker, DirectionsRenderer } from "@react-google-maps/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useStore, Equipment, AxleInfo } from "@/data/fakeData";
import {
  CheckCircle2, ChevronRight, ChevronLeft, MapPin, Truck, Box, FileCheck,
  CheckSquare, Info, Plus, X, ChevronDown, AlertTriangle, RotateCcw,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface AddressValue {
  address: string;
  city: string;
  state: string;
  zip: string;
  latitude?: number;
  longitude?: number;
  googlePlaceId?: string;
}

interface Stop {
  id: string;
  stopType: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  notes: string;
  latitude?: number;
  longitude?: number;
  googlePlaceId?: string;
}

interface AxleRow {
  equipType: string;
  equipUnit: string;
  axleNum: number;
  weight: string;
  spacing: string;
}

interface FormData {
  loadProId: string;
  tripName: string;
  permitTypes: string[];
  permitStartDate: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  bolNumber: string;
  pickup: AddressValue;
  delivery: AddressValue;
  stops: Stop[];
  selectedTractorId: string;
  selectedTrailerId: string;
  loadDescription: string;
  machineryMake: string;
  machineryModel: string;
  machinerySerial: string;
  pieces: string;
  isLegalLoad: boolean;
  axleRows: AxleRow[];
  selectedStates: string[];
  statePermitDates: Record<string, string>;
  stateRouteInputs: Record<string, string>;
  permitRequested: Record<string, boolean>;
  statePermitTypes: Record<string, string>;
  isCustomRoute: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generateLoadProId(): string {
  const year = new Date().getFullYear();
  const num = String(Math.floor(Math.random() * 999999)).padStart(6, "0");
  return `LOAD-${year}-${num}`;
}

function axlesTotal(rows: AxleRow[]): number {
  return rows.reduce((sum, r) => {
    const n = parseInt(r.weight.replace(/,/g, ""), 10);
    return sum + (isNaN(n) ? 0 : n);
  }, 0);
}

// Returns how many times `state` appears at positions 0..idx (1-based occurrence number)
function stateOccurrence(states: string[], idx: number): number {
  return states.slice(0, idx + 1).filter((s) => s === states[idx]).length;
}
// True if the state at idx appears more than once anywhere in the array
function isDupeState(states: string[], idx: number): boolean {
  return states.filter((s) => s === states[idx]).length > 1;
}
// Dict key for state at idx
const sk = (idx: number) => String(idx);

function formatTractor(t: Equipment): string {
  return `${t.id} — ${t.make} — ${t.plate} — VIN ${t.vin ?? "N/A"}`;
}

function formatTrailer(t: Equipment): string {
  return `${t.id} — ${t.make} — ${t.length ?? ""} — ${t.plate}`;
}

const PERMIT_TYPES = ["Oversized", "Overweight", "Overheight", "Overhang"];

const STATE_ABBR: Record<string, string> = {
  "Alabama": "AL", "Alaska": "AK", "Arizona": "AZ", "Arkansas": "AR",
  "California": "CA", "Colorado": "CO", "Connecticut": "CT", "Delaware": "DE",
  "Florida": "FL", "Georgia": "GA", "Hawaii": "HI", "Idaho": "ID",
  "Illinois": "IL", "Indiana": "IN", "Iowa": "IA", "Kansas": "KS",
  "Kentucky": "KY", "Louisiana": "LA", "Maine": "ME", "Maryland": "MD",
  "Massachusetts": "MA", "Michigan": "MI", "Minnesota": "MN", "Mississippi": "MS",
  "Missouri": "MO", "Montana": "MT", "Nebraska": "NE", "Nevada": "NV",
  "New Hampshire": "NH", "New Jersey": "NJ", "New Mexico": "NM", "New York": "NY",
  "North Carolina": "NC", "North Dakota": "ND", "Ohio": "OH", "Oklahoma": "OK",
  "Oregon": "OR", "Pennsylvania": "PA", "Rhode Island": "RI", "South Carolina": "SC",
  "South Dakota": "SD", "Tennessee": "TN", "Texas": "TX", "Utah": "UT",
  "Vermont": "VT", "Virginia": "VA", "Washington": "WA", "West Virginia": "WV",
  "Wisconsin": "WI", "Wyoming": "WY",
};
const ALL_STATE_NAMES = Object.keys(STATE_ABBR).sort();
const ROUTE_PALETTE = ["#2563eb", "#dc2626", "#16a34a", "#d97706"];

const RPA_STATES = new Set(["TX", "CA", "FL", "OK", "IL", "WA", "OH"]);

const ROUTE_TEXT_BY_STATE: Record<string, (from: string, to: string) => string> = {
  AL: () => "I-20 W / I-59 W through Alabama",
  AR: () => "I-40 W through Little Rock, AR",
  AZ: () => "I-10 W through Tucson and Phoenix, AZ toward California",
  CA: (_, to) => `I-10 W into CA, then CA-99 N toward ${to}`,
  CO: () => "I-70 W through Denver and Grand Junction, CO",
  GA: () => "I-20 W through Atlanta, GA",
  IA: () => "I-80 W across Iowa",
  ID: () => "I-84 W through Boise, ID",
  IL: () => "I-70 W / I-55 through Illinois",
  IN: () => "I-70 W through Indianapolis, IN",
  KS: () => "I-70 W across Kansas",
  KY: () => "I-64 W through Kentucky",
  LA: () => "I-10 W through Baton Rouge, LA",
  MO: () => "I-70 W through St. Louis and Kansas City, MO",
  MS: () => "I-20 W through Jackson, MS",
  MT: () => "I-90 W through Montana",
  NE: () => "I-80 W across Nebraska",
  NM: () => "I-10 W through Las Cruces and Deming, NM",
  NV: () => "I-15 N / US-93 through Nevada",
  NY: () => "I-90 W across New York",
  OH: (from) => `I-70 W from ${from}, OH toward Indiana`,
  OK: () => "I-40 W across Oklahoma",
  OR: (_, to) => `I-84 W through Oregon toward ${to}`,
  PA: () => "I-76 W / I-70 W through Pennsylvania",
  SD: () => "I-90 W through South Dakota",
  TN: () => "I-40 W through Nashville and Memphis, TN",
  TX: (from) => `I-10 W from ${from}, TX through San Antonio to El Paso`,
  UT: () => "I-70 W / I-15 S through Utah",
  VA: () => "I-81 S / I-64 W through Virginia",
  WA: (_, to) => `I-5 S from Washington toward ${to}`,
  WI: () => "I-90 W through Wisconsin",
  WY: () => "I-80 W through Wyoming",
};

function getDefaultRouteText(abbr: string, pickupCity: string, deliveryCity: string): string {
  const fn = ROUTE_TEXT_BY_STATE[abbr];
  return fn ? fn(pickupCity, deliveryCity) : `Route through ${abbr}`;
}

// ─── Address Suggestions ──────────────────────────────────────────────────────

interface AddressSuggestion {
  address: string;
  city: string;
  state: string;
  zip: string;
}

const FAKE_ADDRESSES: AddressSuggestion[] = [
  { address: "7975 Holderman St",       city: "Lewis Center", state: "OH", zip: "43035" },
  { address: "5396 N Reese Ave",         city: "Fresno",       state: "CA", zip: "93722" },
  { address: "1820 Industrial Blvd",     city: "Houston",      state: "TX", zip: "77029" },
  { address: "900 Logistics Pkwy",       city: "Dallas",       state: "TX", zip: "75207" },
  { address: "2200 Truck Route Rd",      city: "San Antonio",  state: "TX", zip: "78207" },
  { address: "440 Commerce Blvd",        city: "El Paso",      state: "TX", zip: "79901" },
  { address: "5500 Port Way",            city: "Oakland",      state: "CA", zip: "94601" },
  { address: "1200 Freeway Dr",          city: "Los Angeles",  state: "CA", zip: "90058" },
  { address: "800 Industrial Ave",       city: "Sacramento",   state: "CA", zip: "95811" },
  { address: "330 Commerce Pkwy",        city: "Phoenix",      state: "AZ", zip: "85043" },
  { address: "220 Mountain View Rd",     city: "Reno",         state: "NV", zip: "89501" },
  { address: "440 Logistics Pkwy",       city: "Roanoke",      state: "VA", zip: "24018" },
  { address: "900 Bayou Dr",             city: "Beaumont",     state: "TX", zip: "77702" },
  { address: "1100 Warehouse Blvd",      city: "Albuquerque",  state: "NM", zip: "87102" },
  { address: "2800 Distribution Dr",     city: "Denver",       state: "CO", zip: "80239" },
  { address: "500 Harbor Rd",            city: "Portland",     state: "OR", zip: "97201" },
  { address: "1400 Industrial Park Dr",  city: "Columbus",     state: "OH", zip: "43228" },
  { address: "700 Freight Terminal Rd",  city: "Chicago",      state: "IL", zip: "60638" },
  { address: "3300 Logistics Way",       city: "Kansas City",  state: "MO", zip: "64129" },
  { address: "2500 Cargo Blvd",          city: "Salt Lake City", state: "UT", zip: "84104" },
];

// ─── State Permit Type Options ────────────────────────────────────────────────

const STATE_PERMIT_TYPES: Record<string, string[]> = {
  TX: ["Oversize/Overweight", "Oversize Only", "Overweight Only", "Super Heavy", "Annual Envelope", "Single Trip"],
  CA: ["Single Trip", "Repetitive Permit", "Annual Permit", "Oversize", "Overweight", "Transportation Permit"],
  NM: ["Single Trip", "Annual Permit", "Oversize", "Overweight", "Oversize/Overweight"],
  AZ: ["Single Trip", "Class C", "Oversize", "Overweight", "Oversize/Overweight"],
  NV: ["Single Trip", "Annual", "Overdimensional", "Oversize", "Overweight"],
  OR: ["Single Trip", "Continuous Trip", "Extended Weight", "Oversize", "Overweight"],
  OH: ["Single Trip", "Continuing Permit", "Superload", "Oversize", "Overweight"],
  IN: ["Single Trip", "Annual", "Superload", "Oversize", "Overweight"],
  IL: ["Single Trip", "Limited Continuous", "Superload", "Oversize", "Overweight"],
  MO: ["Single Trip", "Annual", "Oversize", "Overweight"],
  KS: ["Single Trip", "Annual", "Oversize", "Overweight"],
  CO: ["Single Trip", "Annual", "Oversize", "Overweight"],
  UT: ["Single Trip", "Annual", "Oversize", "Overweight"],
  OK: ["Single Trip", "Annual", "Oversize", "Overweight"],
  WY: ["Single Trip", "Annual", "Oversize", "Overweight"],
  MT: ["Single Trip", "Annual", "Oversize", "Overweight"],
  ID: ["Single Trip", "Annual", "Oversize", "Overweight"],
  WI: ["Single Trip", "Annual", "Oversize", "Overweight"],
  MN: ["Single Trip", "Annual", "Oversize", "Overweight"],
  SD: ["Single Trip", "Annual", "Oversize", "Overweight"],
};
const DEFAULT_PERMIT_OPTIONS = ["Single Trip", "Oversize", "Overweight", "Oversize/Overweight"];

// ─── Route Variant Presets ────────────────────────────────────────────────────

const ROUTE_VARIANTS: Record<string, string[]> = {
  "Southern Route":  ["Ohio", "Indiana", "Illinois", "Missouri", "Oklahoma", "Texas", "New Mexico", "Arizona", "California"],
  "Central Route":   ["Ohio", "Indiana", "Illinois", "Missouri", "Kansas", "Colorado", "Utah", "Nevada", "California"],
  "Northern Route":  ["Ohio", "Indiana", "Illinois", "Wisconsin", "Minnesota", "South Dakota", "Wyoming", "Montana", "Idaho", "Oregon", "California"],
  "TX Re-Entry":     ["Oklahoma", "Texas", "New Mexico", "Texas", "Arizona", "California"],
};

const STEPS = [
  { id: 1, title: "Trip Info",          icon: Info },
  { id: 2, title: "Pickup & Delivery",  icon: MapPin },
  { id: 3, title: "Equipment",          icon: Truck },
  { id: 4, title: "Load",               icon: Box },
  { id: 5, title: "Axle",               icon: Truck },
  { id: 6, title: "Dimensions",         icon: Box },
  { id: 7, title: "States",             icon: MapPin },
  { id: 8, title: "Coverage",           icon: FileCheck },
  { id: 9, title: "Review",             icon: CheckSquare },
];

// ─── Searchable Equipment Combo ───────────────────────────────────────────────

function EquipmentCombo({
  items, value, onChange, formatItem, placeholder,
}: {
  items: Equipment[];
  value: string;
  onChange: (id: string) => void;
  formatItem: (item: Equipment) => string;
  placeholder: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = items.find((i) => i.id === value);
  const filtered = query
    ? items.filter((i) => formatItem(i).toLowerCase().includes(query.toLowerCase()))
    : items;

  useEffect(() => {
    function close(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <Input
          value={open ? query : (selected ? formatItem(selected) : "")}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => { setQuery(""); setOpen(true); }}
          placeholder={placeholder}
          className="pr-8 text-sm"
        />
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>
      {open && (
        <div className="absolute z-30 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-56 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-3 text-sm text-slate-400 text-center">No matching equipment</div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { onChange(item.id); setOpen(false); setQuery(""); }}
                className={`w-full text-left px-3 py-2.5 text-sm hover:bg-slate-50 border-b border-slate-50 last:border-0 ${value === item.id ? "bg-primary/5 font-medium" : ""}`}
              >
                {formatItem(item)}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ─── Add Tractor Modal ────────────────────────────────────────────────────────

function AddTractorModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (id: string) => void }) {
  const addTractor = useStore((s) => s.addTractor);
  const [unit, setUnit] = useState("");
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [plate, setPlate] = useState("");
  const [licenseState, setLicenseState] = useState("TX");
  const [vin, setVin] = useState("");
  const [status, setStatus] = useState("Active");
  const [axles, setAxles] = useState<{ weight: string; spacing: string }[]>([{ weight: "", spacing: "0' 0\"" }]);
  const [error, setError] = useState("");

  function reset() {
    setUnit(""); setYear(""); setMake(""); setPlate(""); setLicenseState("TX");
    setVin(""); setStatus("Active"); setAxles([{ weight: "", spacing: "0' 0\"" }]); setError("");
  }

  function addAxle() { setAxles((prev) => [...prev, { weight: "", spacing: "" }]); }
  function removeAxle(i: number) { setAxles((prev) => prev.filter((_, idx) => idx !== i)); }
  function updateAxle(i: number, field: "weight" | "spacing", val: string) {
    setAxles((prev) => prev.map((a, idx) => idx === i ? { ...a, [field]: val } : a));
  }

  function save() {
    if (!unit.trim() || !make.trim()) { setError("Unit Number and Make are required."); return; }
    const newT: Equipment = {
      id: unit.trim(),
      year,
      make: `${year} ${make}`.trim(),
      plate: `${licenseState} plate ${plate}`,
      licenseState,
      vin,
      status,
      companyId: useStore.getState().selectedCompanyId,
      axles: axles.map((a, i): AxleInfo => ({ weight: a.weight || "0", spacing: i === 0 ? "0' 0\"" : a.spacing })),
    };
    addTractor(newT);
    onSaved(newT.id);
    reset();
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={() => { reset(); onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Tractor</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">{error}</div>}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Unit Number *</label>
              <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="T-999" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Year</label>
              <Input value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" />
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-medium text-slate-700">Make & Model *</label>
              <Input value={make} onChange={(e) => setMake(e.target.value)} placeholder="Peterbilt 389" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">License Plate</label>
              <Input value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="AB1234" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">License State</label>
              <Select value={licenseState} onValueChange={setLicenseState}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["TX","CA","AZ","NM","NV","OR","OH","IL"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-medium text-slate-700">VIN</label>
              <Input value={vin} onChange={(e) => setVin(e.target.value)} placeholder="1XP..." />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Status</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Axle Information</label>
              <Button size="sm" variant="outline" onClick={addAxle} className="h-7 text-xs gap-1">
                <Plus className="w-3 h-3" /> Add Axle
              </Button>
            </div>
            <div className="space-y-2">
              {axles.map((axle, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                  <span className="text-xs text-slate-500 w-14 shrink-0">Axle {i + 1}</span>
                  <Input
                    value={axle.weight}
                    onChange={(e) => updateAxle(i, "weight", e.target.value)}
                    placeholder="Weight (lbs)"
                    className="h-8 text-xs"
                  />
                  <Input
                    value={i === 0 ? "0' 0\"" : axle.spacing}
                    onChange={(e) => { if (i !== 0) updateAxle(i, "spacing", e.target.value); }}
                    placeholder="Spacing"
                    className={`h-8 text-xs ${i === 0 ? "text-slate-400" : ""}`}
                    disabled={i === 0}
                  />
                  {axles.length > 1 && (
                    <button onClick={() => removeAxle(i)} className="p-1 text-slate-400 hover:text-red-500">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={save}>Save Tractor</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Trailer Modal ────────────────────────────────────────────────────────

function AddTrailerModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (id: string) => void }) {
  const addTrailer = useStore((s) => s.addTrailer);
  const [unit, setUnit] = useState("");
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [plate, setPlate] = useState("");
  const [licenseState, setLicenseState] = useState("TX");
  const [serial, setSerial] = useState("");
  const [length, setLength] = useState("");
  const [type, setType] = useState("Flatbed");
  const [status, setStatus] = useState("Active");
  const [axles, setAxles] = useState<{ weight: string; spacing: string }[]>([{ weight: "", spacing: "0' 0\"" }]);
  const [error, setError] = useState("");

  function reset() {
    setUnit(""); setYear(""); setMake(""); setPlate(""); setLicenseState("TX");
    setSerial(""); setLength(""); setType("Flatbed"); setStatus("Active");
    setAxles([{ weight: "", spacing: "0' 0\"" }]); setError("");
  }

  function addAxle() { setAxles((prev) => [...prev, { weight: "", spacing: "" }]); }
  function removeAxle(i: number) { setAxles((prev) => prev.filter((_, idx) => idx !== i)); }
  function updateAxle(i: number, field: "weight" | "spacing", val: string) {
    setAxles((prev) => prev.map((a, idx) => idx === i ? { ...a, [field]: val } : a));
  }

  function save() {
    if (!unit.trim() || !make.trim()) { setError("Unit Number and Make are required."); return; }
    const newT: Equipment = {
      id: unit.trim(),
      year,
      make: `${year} ${make}`.trim(),
      length: length ? `${length}ft` : undefined,
      plate: `${licenseState} plate ${plate}`,
      licenseState,
      serialNumber: serial,
      type,
      status,
      companyId: useStore.getState().selectedCompanyId,
      axles: axles.map((a, i): AxleInfo => ({ weight: a.weight || "0", spacing: i === 0 ? "0' 0\"" : a.spacing })),
    };
    addTrailer(newT);
    onSaved(newT.id);
    reset();
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={() => { reset(); onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Trailer</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">{error}</div>}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Unit Number *</label>
              <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="RGN-99" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Year</label>
              <Input value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" />
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-medium text-slate-700">Make & Model *</label>
              <Input value={make} onChange={(e) => setMake(e.target.value)} placeholder="Fontaine RGN" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Trailer Length (ft)</label>
              <Input value={length} onChange={(e) => setLength(e.target.value)} placeholder="55" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Trailer Type</label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["RGN", "Lowboy", "Step Deck", "Flatbed", "Extendable", "Other"].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">License Plate</label>
              <Input value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="AB1234" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">License State</label>
              <Select value={licenseState} onValueChange={setLicenseState}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["TX","CA","AZ","NM","NV","OR","OH","IL"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-medium text-slate-700">Serial Number</label>
              <Input value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="SER2024..." />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Status</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Axle Information</label>
              <Button size="sm" variant="outline" onClick={addAxle} className="h-7 text-xs gap-1">
                <Plus className="w-3 h-3" /> Add Axle
              </Button>
            </div>
            <div className="space-y-2">
              {axles.map((axle, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                  <span className="text-xs text-slate-500 w-14 shrink-0">Axle {i + 1}</span>
                  <Input
                    value={axle.weight}
                    onChange={(e) => updateAxle(i, "weight", e.target.value)}
                    placeholder="Weight (lbs)"
                    className="h-8 text-xs"
                  />
                  <Input
                    value={i === 0 ? "0' 0\"" : axle.spacing}
                    onChange={(e) => updateAxle(i, "spacing", e.target.value)}
                    placeholder="Spacing"
                    className="h-8 text-xs"
                    disabled={i === 0}
                  />
                  {axles.length > 1 && (
                    <button onClick={() => removeAxle(i)} className="p-1 text-slate-400 hover:text-red-500">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={save}>Save Trailer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Google Maps library list (must be stable — defined outside component) ────

const MAPS_LIBRARIES: ("places" | "geometry")[] = ["places", "geometry"];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function NewTrip() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);

  const allTractors = useStore((s) => s.tractors);
  const allTrailers = useStore((s) => s.trailers);
  const storeCompanies = useStore((s) => s.companies);
  const selectedCompanyId = useStore((s) => s.selectedCompanyId);
  const activeTractors = allTractors.filter((t) => t.status === "Active");
  const activeTrailers = allTrailers.filter((t) => t.status === "Active");

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "",
    libraries: MAPS_LIBRARIES,
  });

  const [formData, setFormData] = useState<FormData>({
    loadProId: generateLoadProId(),
    tripName: "Lewis Center OH to Fresno CA Excavator Move",
    permitTypes: ["Oversized", "Overweight"],
    permitStartDate: "2026-05-10",
    contactName: "Michael Carter",
    contactEmail: "",
    contactPhone: "",
    bolNumber: "",
    pickup:   { address: "7975 Holderman St", city: "Lewis Center", state: "OH", zip: "43035" },
    delivery: { address: "5396 North Reese Avenue", city: "Fresno",  state: "CA", zip: "93722" },
    stops: [],
    selectedTractorId: "T-104",
    selectedTrailerId: "RGN-55",
    loadDescription: "Komatsu Excavator PC490",
    machineryMake: "Komatsu",
    machineryModel: "PC490LC",
    machinerySerial: "KMTC490XJH129882",
    pieces: "1",
    isLegalLoad: false,
    axleRows: [],
    selectedStates: [],
    statePermitDates: {},
    stateRouteInputs: {},
    permitRequested: {},
    statePermitTypes: {},
    isCustomRoute: false,
  });

  const update = (patch: Partial<FormData>) => setFormData((prev) => ({ ...prev, ...patch }));

  // Prefill contact info from active company
  useEffect(() => {
    const company = storeCompanies.find((c) => c.id === selectedCompanyId);
    if (company) update({ contactEmail: company.email, contactPhone: company.phone });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCompanyId]);

  // Auto-populate axle rows (continuous numbering: trailer continues from tractor)
  useEffect(() => {
    const tractor = allTractors.find((t) => t.id === formData.selectedTractorId);
    const trailer = allTrailers.find((t) => t.id === formData.selectedTrailerId);
    const rows: AxleRow[] = [];
    const tractorAxles = tractor?.axles ?? [];
    const trailerAxles = trailer?.axles ?? [];
    tractorAxles.forEach((a, i) => {
      rows.push({ equipType: "Tractor", equipUnit: tractor!.id, axleNum: i + 1, weight: a.weight, spacing: a.spacing });
    });
    trailerAxles.forEach((a, i) => {
      rows.push({ equipType: "Trailer", equipUnit: trailer!.id, axleNum: tractorAxles.length + i + 1, weight: a.weight, spacing: a.spacing });
    });
    update({ axleRows: rows });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.selectedTractorId, formData.selectedTrailerId]);

  const nextStep = () => setCurrentStep((p) => Math.min(p + 1, 9));
  const prevStep = () => setCurrentStep((p) => Math.max(p - 1, 1));

  const handleSubmit = () => {
    toast({
      title: "Trip submitted",
      description: `${formData.loadProId} — TX covered by annual permit. CA RPA filing job created (RPA-2044).`,
      duration: 5000,
    });
    setLocation("/trips/TRIP-1001");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">New Trip Wizard</h1>
        <p className="text-slate-500">Create a new permit trip filing request.</p>
      </div>

      <Card className="border-0 shadow-md">
        {/* Step tabs */}
        <div className="flex flex-wrap border-b border-slate-100 overflow-x-auto">
          {STEPS.map((step) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            return (
              <div
                key={step.id}
                className={`flex items-center py-3 px-2 sm:px-4 cursor-pointer transition-colors flex-1 min-w-[80px] justify-center ${
                  isActive ? "border-b-2 border-primary bg-primary/5" :
                  isCompleted ? "text-slate-600 hover:bg-slate-50" : "text-slate-400"
                }`}
                onClick={() => setCurrentStep(step.id)}
              >
                <div className="flex flex-col sm:flex-row items-center gap-1.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 ${
                    isActive ? "bg-primary text-white" :
                    isCompleted ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-3 h-3" /> : step.id}
                  </div>
                  <span className={`text-[11px] hidden sm:block font-medium leading-tight text-center ${isActive ? "text-primary font-bold" : ""}`}>
                    {step.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <CardContent className="p-6 sm:p-10 min-h-[420px]">
          {currentStep === 1 && <Step1 formData={formData} update={update} />}
          {currentStep === 2 && <Step2 formData={formData} update={update} isLoaded={isLoaded} />}
          {currentStep === 3 && (
            <Step3
              formData={formData}
              update={update}
              activeTractors={activeTractors}
              activeTrailers={activeTrailers}
            />
          )}
          {currentStep === 4 && <Step4 formData={formData} update={update} />}
          {currentStep === 5 && <Step5 formData={formData} update={update} />}
          {currentStep === 6 && <Step6 />}
          {currentStep === 7 && <Step7 formData={formData} update={update} isLoaded={isLoaded} />}
          {currentStep === 8 && <Step8 formData={formData} />}
          {currentStep === 9 && <Step9 formData={formData} />}
        </CardContent>

        <div className="flex items-center justify-between p-6 border-t border-slate-100 bg-slate-50 rounded-b-lg">
          <Button variant="outline" onClick={prevStep} disabled={currentStep === 1} className="gap-2">
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>
          {currentStep < 9 ? (
            <Button
              onClick={nextStep}
              className="gap-2"
              disabled={
                currentStep === 7 && (
                  formData.selectedStates.length === 0 ||
                  !formData.selectedStates.some((_, i) => formData.permitRequested[sk(i)])
                )
              }
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
              Submit Trip <CheckCircle2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

// ─── Step 1: Trip Information ─────────────────────────────────────────────────

function Step1CompanyDisplay() {
  const companies = useStore((s) => s.companies);
  const selectedCompanyId = useStore((s) => s.selectedCompanyId);
  const company = companies.find((c) => c.id === selectedCompanyId);
  return <Input value={company?.name ?? "—"} disabled className="bg-slate-50 text-slate-700" />;
}

function Step1({ formData, update }: { formData: FormData; update: (p: Partial<FormData>) => void }) {
  const togglePermit = (type: string, checked: boolean) => {
    if (checked) update({ permitTypes: [...formData.permitTypes, type] });
    else update({ permitTypes: formData.permitTypes.filter((t) => t !== type) });
  };

  return (
    <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Trip Information</h2>
        <p className="text-slate-500 text-sm">Basic details about this permit request.</p>
      </div>

      {/* Load Pro ID */}
      <div className="p-4 bg-slate-900 rounded-xl flex items-center gap-4">
        <div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-0.5">Load Pro ID</p>
          <p className="text-lg font-mono font-bold text-white">{formData.loadProId}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Trip Name</label>
          <Input value={formData.tripName} onChange={(e) => update({ tripName: e.target.value })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Company</label>
            <Step1CompanyDisplay />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Contact Name</label>
            <Input value={formData.contactName} onChange={(e) => update({ contactName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Contact Email</label>
            <Input type="email" value={formData.contactEmail} onChange={(e) => update({ contactEmail: e.target.value })} placeholder="permits@company.com" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Contact Phone</label>
            <Input type="tel" value={formData.contactPhone} onChange={(e) => update({ contactPhone: e.target.value })} placeholder="000-000-0000" />
          </div>
        </div>

        {/* Permit Type Checkboxes */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Permit Types <span className="text-red-500">*</span>
            <span className="text-xs text-slate-400 font-normal ml-2">Select all that apply</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PERMIT_TYPES.map((type) => (
              <label
                key={type}
                className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                  formData.permitTypes.includes(type)
                    ? "border-primary bg-primary/5"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Checkbox
                  id={`pt-${type}`}
                  checked={formData.permitTypes.includes(type)}
                  onCheckedChange={(v) => togglePermit(type, !!v)}
                />
                <span className="text-sm font-medium text-slate-700">{type}</span>
              </label>
            ))}
          </div>
          {formData.permitTypes.length === 0 && (
            <p className="text-sm text-red-600 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> At least one permit type must be selected.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Address Autocomplete + Map Preview ──────────────────────────────────────

// ─── New Places API shim types (AutocompleteSuggestion, March 2025+) ──────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GPlaceSuggestion = any;

function hasNewPlacesApi(): boolean {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return typeof (window as any).google?.maps?.places?.AutocompleteSuggestion?.fetchAutocompleteSuggestions === "function";
}

async function fetchNewPlacePredictions(input: string): Promise<GPlaceSuggestion[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const api = (window as any).google.maps.places.AutocompleteSuggestion;
  const { suggestions } = await api.fetchAutocompleteSuggestions({
    input,
    includedRegionCodes: ["us"],
  });
  return (suggestions ?? []).slice(0, 6) as GPlaceSuggestion[];
}

async function fetchNewPlaceDetails(suggestion: GPlaceSuggestion): Promise<AddressValue | null> {
  try {
    const place = suggestion.placePrediction.toPlace();
    await place.fetchFields({ fields: ["formattedAddress", "addressComponents", "location"] });
    const comps: { types: string[]; longText: string; shortText: string }[] = place.addressComponents ?? [];
    const get = (t: string) => comps.find((c) => c.types.includes(t))?.longText ?? "";
    const getS = (t: string) => comps.find((c) => c.types.includes(t))?.shortText ?? "";
    const street = `${get("street_number")} ${get("route")}`.trim();
    const city = get("locality") || get("sublocality") || get("administrative_area_level_2");
    const state = getS("administrative_area_level_1");
    const zip = get("postal_code");
    const lat: number | undefined = place.location?.lat?.();
    const lng: number | undefined = place.location?.lng?.();
    return {
      address: street || place.formattedAddress || "",
      city, state, zip,
      latitude: lat, longitude: lng,
      googlePlaceId: suggestion.placePrediction.placeId,
    };
  } catch {
    return null;
  }
}

function parseSecondaryText(secondary: string): { city: string; state: string; zip: string } {
  const cleaned = secondary.replace(/,?\s*(USA|United States)\s*$/i, "").trim();
  const m = cleaned.match(/^(.+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)?/);
  if (m) return { city: m[1].trim(), state: m[2], zip: m[3] ?? "" };
  return { city: "", state: "", zip: "" };
}

function AddressField({ value, onChange, onSuggestionSelect, placeholder = "Start typing address (3+ chars)…", isLoaded = false }: {
  value: string;
  onChange: (v: string) => void;
  onSuggestionSelect: (a: AddressValue) => void;
  placeholder?: string;
  isLoaded?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [newSuggestions, setNewSuggestions] = useState<GPlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [placesBlocked, setPlacesBlocked] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const useFake = !isLoaded || !apiKey || placesBlocked;

  useEffect(() => {
    function close(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  async function fetchPredictions(input: string) {
    if (!isLoaded || !apiKey || placesBlocked || input.length < 3) return;
    if (!hasNewPlacesApi()) { setPlacesBlocked(true); return; }
    setLoading(true);
    try {
      const results = await fetchNewPlacePredictions(input);
      setNewSuggestions(results);
      setOpen(true);
    } catch {
      setPlacesBlocked(true);
      setNewSuggestions([]);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(v: string) {
    onChange(v);
    setOpen(v.length >= 3);
    if (useFake) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchPredictions(v), 400);
  }

  async function handleSelectNewSuggestion(suggestion: GPlaceSuggestion) {
    setNewSuggestions([]);
    setOpen(false);
    const mainText = suggestion.placePrediction?.mainText?.text ?? suggestion.placePrediction?.text?.text ?? "";
    const secondaryText = suggestion.placePrediction?.secondaryText?.text ?? "";
    const result = await fetchNewPlaceDetails(suggestion);
    if (result) {
      const parsed = (!result.city || !result.state) ? parseSecondaryText(secondaryText) : null;
      const final: AddressValue = {
        ...result,
        city: result.city || parsed?.city || "",
        state: result.state || parsed?.state || "",
        zip: result.zip || parsed?.zip || "",
        address: result.address || mainText,
      };
      onSuggestionSelect(final);
    } else {
      const parsed = parseSecondaryText(secondaryText);
      onSuggestionSelect({ address: mainText, city: parsed.city, state: parsed.state, zip: parsed.zip });
    }
  }

  const fakeSuggestions = useFake && value.length >= 3
    ? FAKE_ADDRESSES.filter((a) =>
        `${a.address} ${a.city} ${a.state}`.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 6)
    : [];

  const showList = open && (useFake ? fakeSuggestions.length > 0 : newSuggestions.length > 0);

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <Input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => { if (value.length >= 3) setOpen(true); }}
          placeholder={placeholder}
          className="text-sm"
        />
        {loading && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
            <div className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
      {showList && (
        <div className="absolute z-30 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-48 overflow-y-auto">
          {useFake
            ? fakeSuggestions.map((a, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { onSuggestionSelect(a); setOpen(false); }}
                  className="w-full text-left px-3 py-2.5 hover:bg-slate-50 border-b border-slate-50 last:border-0"
                >
                  <p className="text-sm font-medium text-slate-800">{a.address}</p>
                  <p className="text-xs text-slate-500">{a.city}, {a.state} {a.zip}</p>
                </button>
              ))
            : newSuggestions.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelectNewSuggestion(s)}
                  className="w-full text-left px-3 py-2.5 hover:bg-slate-50 border-b border-slate-50 last:border-0"
                >
                  <p className="text-sm font-medium text-slate-800">{s.placePrediction?.mainText?.text ?? s.placePrediction?.text?.text ?? ""}</p>
                  <p className="text-xs text-slate-500">{s.placePrediction?.secondaryText?.text ?? ""}</p>
                </button>
              ))
          }
        </div>
      )}
    </div>
  );
}

function MiniMap({ latitude, longitude, city, state, isLoaded }: {
  latitude?: number; longitude?: number;
  city: string; state: string; isLoaded: boolean;
}) {
  const hasCoords = latitude != null && longitude != null;
  const hasLocation = !!(city || state);
  if (!hasLocation) return (
    <div className="w-full h-full rounded-lg border border-slate-200 bg-slate-100 flex flex-col items-center justify-center gap-1.5">
      <MapPin className="w-6 h-6 text-slate-300" />
      <span className="text-[11px] text-slate-400">Map preview</span>
    </div>
  );
  if (!isLoaded || !hasCoords) return (
    <div className="w-full h-full rounded-lg border border-slate-200 bg-slate-100 flex flex-col items-center justify-center gap-1.5 px-2">
      <MapPin className="w-5 h-5 text-blue-400" />
      <span className="text-[11px] text-slate-600 font-medium text-center">{city}{state ? `, ${state}` : ""}</span>
    </div>
  );
  const center = { lat: latitude!, lng: longitude! };
  return (
    <GoogleMap
      mapContainerClassName="w-full h-full rounded-lg"
      center={center}
      zoom={14}
      options={{ disableDefaultUI: true, zoomControl: false, scrollwheel: false, draggable: false, clickableIcons: false, gestureHandling: "none" }}
    >
      <Marker position={center} />
    </GoogleMap>
  );
}

// ─── Step 2: Pickup & Delivery ────────────────────────────────────────────────

function Step2({ formData, update, isLoaded }: { formData: FormData; update: (p: Partial<FormData>) => void; isLoaded: boolean }) {
  const setPickup = (p: Partial<AddressValue>) => update({ pickup: { ...formData.pickup, ...p } });
  const setDelivery = (d: Partial<AddressValue>) => update({ delivery: { ...formData.delivery, ...d } });

  function addStop() {
    const s: Stop = { id: `stop-${Date.now()}`, stopType: "Delivery Stop", address: "", city: "", state: "", zip: "", notes: "" };
    update({ stops: [...formData.stops, s] });
  }
  function removeStop(id: string) { update({ stops: formData.stops.filter((s) => s.id !== id) }); }
  function updateStop(id: string, patch: Partial<Stop>) {
    update({ stops: formData.stops.map((s) => s.id === id ? { ...s, ...patch } : s) });
  }
  const stopLetters = ["C", "D", "E", "F", "G"];

  return (
    <div className="space-y-5 max-w-2xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Pickup & Delivery</h2>
        <p className="text-slate-500 text-sm">Where is the load starting and ending? Optionally add intermediate stops.</p>
      </div>

      <div className="space-y-3">
        {/* ── Pickup ── */}
        <div className="p-4 border border-emerald-200 rounded-xl bg-emerald-50/30 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-xs font-bold text-white shrink-0">A</div>
            <h3 className="font-semibold text-slate-800">Pickup Location</h3>
          </div>
          <div className="flex gap-3">
            <div className="flex-1 space-y-2 min-w-0">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Address</label>
                <AddressField
                  value={formData.pickup.address}
                  onChange={(v) => setPickup({ address: v })}
                  onSuggestionSelect={(a) => update({ pickup: { address: a.address, city: a.city, state: a.state, zip: a.zip, latitude: a.latitude, longitude: a.longitude, googlePlaceId: a.googlePlaceId } })}
                  isLoaded={isLoaded}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">City</label>
                  <Input value={formData.pickup.city} onChange={(e) => setPickup({ city: e.target.value })} placeholder="Lewis Center" className="h-8 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">State</label>
                  <Input value={formData.pickup.state} onChange={(e) => setPickup({ state: e.target.value })} placeholder="OH" maxLength={2} className="h-8 text-sm uppercase" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">ZIP</label>
                  <Input value={formData.pickup.zip} onChange={(e) => setPickup({ zip: e.target.value })} placeholder="43035" className="h-8 text-sm" />
                </div>
              </div>
            </div>
            <div className="w-44 h-[116px] shrink-0">
              <MiniMap latitude={formData.pickup.latitude} longitude={formData.pickup.longitude} city={formData.pickup.city} state={formData.pickup.state} isLoaded={isLoaded} />
            </div>
          </div>
        </div>

        {/* ── Intermediate Stops ── */}
        {formData.stops.map((stop, idx) => (
          <div key={stop.id} className="p-4 border border-amber-200 rounded-xl bg-amber-50/20 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {stopLetters[idx] ?? String.fromCharCode(67 + idx)}
                </div>
                <h3 className="font-semibold text-slate-800">Intermediate Stop {idx + 1}</h3>
              </div>
              <button type="button" onClick={() => removeStop(stop.id)} className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
            <div className="flex gap-3">
              <div className="flex-1 space-y-2 min-w-0">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700">Address</label>
                  <AddressField
                    value={stop.address}
                    onChange={(v) => updateStop(stop.id, { address: v })}
                    onSuggestionSelect={(a) => updateStop(stop.id, { address: a.address, city: a.city, state: a.state, zip: a.zip, latitude: a.latitude, longitude: a.longitude, googlePlaceId: a.googlePlaceId })}
                    isLoaded={isLoaded}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">City</label>
                    <Input value={stop.city} onChange={(e) => updateStop(stop.id, { city: e.target.value })} placeholder="City" className="h-8 text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">State</label>
                    <Input value={stop.state} onChange={(e) => updateStop(stop.id, { state: e.target.value })} maxLength={2} className="h-8 text-sm uppercase" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">ZIP</label>
                    <Input value={stop.zip} onChange={(e) => updateStop(stop.id, { zip: e.target.value })} placeholder="00000" className="h-8 text-sm" />
                  </div>
                </div>
              </div>
              <div className="w-44 h-[116px] shrink-0">
                <MiniMap latitude={stop.latitude} longitude={stop.longitude} city={stop.city} state={stop.state} isLoaded={isLoaded} />
              </div>
            </div>
          </div>
        ))}

        {/* ── Add Stop button ── */}
        <button
          type="button"
          onClick={addStop}
          className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-sm font-medium text-slate-500 hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50/30 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Intermediate Stop
        </button>

        {/* ── Delivery ── */}
        <div className="p-4 border border-slate-300 rounded-xl bg-slate-900/5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-slate-900 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {formData.stops.length > 0 ? (stopLetters[formData.stops.length] ?? "Z") : "B"}
            </div>
            <h3 className="font-semibold text-slate-800">Delivery Location</h3>
          </div>
          <div className="flex gap-3">
            <div className="flex-1 space-y-2 min-w-0">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Address</label>
                <AddressField
                  value={formData.delivery.address}
                  onChange={(v) => setDelivery({ address: v })}
                  onSuggestionSelect={(a) => update({ delivery: { address: a.address, city: a.city, state: a.state, zip: a.zip, latitude: a.latitude, longitude: a.longitude, googlePlaceId: a.googlePlaceId } })}
                  isLoaded={isLoaded}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">City</label>
                  <Input value={formData.delivery.city} onChange={(e) => setDelivery({ city: e.target.value })} placeholder="Fresno" className="h-8 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">State</label>
                  <Input value={formData.delivery.state} onChange={(e) => setDelivery({ state: e.target.value })} placeholder="CA" maxLength={2} className="h-8 text-sm uppercase" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">ZIP</label>
                  <Input value={formData.delivery.zip} onChange={(e) => setDelivery({ zip: e.target.value })} placeholder="93722" className="h-8 text-sm" />
                </div>
              </div>
            </div>
            <div className="w-44 h-[116px] shrink-0">
              <MiniMap latitude={formData.delivery.latitude} longitude={formData.delivery.longitude} city={formData.delivery.city} state={formData.delivery.state} isLoaded={isLoaded} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Step 3: Equipment ────────────────────────────────────────────────────────

function Step3({ formData, update, activeTractors, activeTrailers }: {
  formData: FormData;
  update: (p: Partial<FormData>) => void;
  activeTractors: Equipment[];
  activeTrailers: Equipment[];
}) {
  const [showAddTractor, setShowAddTractor] = useState(false);
  const [showAddTrailer, setShowAddTrailer] = useState(false);

  const selectedTractor = activeTractors.find((t) => t.id === formData.selectedTractorId);
  const selectedTrailer = activeTrailers.find((t) => t.id === formData.selectedTrailerId);

  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Equipment Information</h2>
        <p className="text-slate-500 text-sm">Select the tractor and trailer for this trip. Only active equipment is shown.</p>
      </div>

      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-purple-600 mt-0.5 shrink-0" />
        <div>
          <h4 className="font-semibold text-purple-900 text-sm">Active Annual Permit Detected</h4>
          <p className="text-sm text-purple-700">This tractor + trailer combination has an active TX annual permit (TX-ANN-88421).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tractor */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-semibold text-slate-900">Tractor</h3>
            <button
              type="button"
              onClick={() => setShowAddTractor(true)}
              className="text-sm text-primary hover:underline flex items-center gap-1 font-medium"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Tractor
            </button>
          </div>
          <EquipmentCombo
            items={activeTractors}
            value={formData.selectedTractorId}
            onChange={(id) => update({ selectedTractorId: id })}
            formatItem={formatTractor}
            placeholder="Search by unit, make, plate, or VIN..."
          />
          {selectedTractor && (
            <Card className="bg-slate-50">
              <CardContent className="p-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Make/Model:</span><span className="font-medium">{selectedTractor.make}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">VIN:</span><span className="font-medium font-mono text-xs">{selectedTractor.vin ?? "—"}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Plate:</span><span className="font-medium">{selectedTractor.plate}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Axles:</span><span className="font-medium">{selectedTractor.axles?.length ?? 0} axles / {(selectedTractor.axles ?? []).reduce((s, a) => s + parseInt(a.weight.replace(/,/g, ""), 10), 0).toLocaleString()} lbs</span></div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Trailer */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-semibold text-slate-900">Trailer</h3>
            <button
              type="button"
              onClick={() => setShowAddTrailer(true)}
              className="text-sm text-primary hover:underline flex items-center gap-1 font-medium"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Trailer
            </button>
          </div>
          <EquipmentCombo
            items={activeTrailers}
            value={formData.selectedTrailerId}
            onChange={(id) => update({ selectedTrailerId: id })}
            formatItem={formatTrailer}
            placeholder="Search by unit, make, plate, or serial..."
          />
          {selectedTrailer && (
            <Card className="bg-slate-50">
              <CardContent className="p-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Type:</span><span className="font-medium">{selectedTrailer.type ?? "—"}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Length:</span><span className="font-medium">{selectedTrailer.length ?? "—"}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Plate:</span><span className="font-medium">{selectedTrailer.plate}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Axles:</span><span className="font-medium">{selectedTrailer.axles?.length ?? 0} axles / {(selectedTrailer.axles ?? []).reduce((s, a) => s + parseInt(a.weight.replace(/,/g, ""), 10), 0).toLocaleString()} lbs</span></div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <AddTractorModal
        open={showAddTractor}
        onClose={() => setShowAddTractor(false)}
        onSaved={(id) => update({ selectedTractorId: id })}
      />
      <AddTrailerModal
        open={showAddTrailer}
        onClose={() => setShowAddTrailer(false)}
        onSaved={(id) => update({ selectedTrailerId: id })}
      />
    </div>
  );
}

// ─── Step 4: Load Information ─────────────────────────────────────────────────

function Step4({ formData, update }: { formData: FormData; update: (p: Partial<FormData>) => void }) {
  const descError = formData.loadDescription.trim() === "";

  return (
    <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Load Information</h2>
        <p className="text-slate-500 text-sm">Details about the cargo being hauled.</p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Load Pro ID</label>
            <Input value={formData.loadProId} disabled className="bg-slate-50 font-mono text-sm text-slate-500" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">BOL Number</label>
            <Input value={formData.bolNumber} onChange={(e) => update({ bolNumber: e.target.value })} placeholder="e.g. BOL-2026-00421" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
            Load Description <span className="text-red-500">*</span>
          </label>
          <Input
            value={formData.loadDescription}
            onChange={(e) => update({ loadDescription: e.target.value })}
            placeholder="e.g. Komatsu Excavator PC490"
            className={descError ? "border-red-400" : ""}
          />
          {descError && (
            <p className="text-sm text-red-600 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> Load description is required.
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Machinery Make</label>
            <Input value={formData.machineryMake} onChange={(e) => update({ machineryMake: e.target.value })} placeholder="Komatsu" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Machinery Model</label>
            <Input value={formData.machineryModel} onChange={(e) => update({ machineryModel: e.target.value })} placeholder="PC490LC" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Machinery Serial Number(s)</label>
            <Input value={formData.machinerySerial} onChange={(e) => update({ machinerySerial: e.target.value })} placeholder="KMTC490..." />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Number of Pieces</label>
            <Input type="number" value={formData.pieces} onChange={(e) => update({ pieces: e.target.value })} min="1" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Step 5: Axle Information ─────────────────────────────────────────────────

function Step5({ formData, update }: { formData: FormData; update: (p: Partial<FormData>) => void }) {
  const totalWeight = axlesTotal(formData.axleRows);

  const updateRow = (i: number, field: keyof AxleRow, val: string) => {
    update({
      axleRows: formData.axleRows.map((r, idx) => idx === i ? { ...r, [field]: val } : r),
    });
  };

  const addRow = () => {
    update({
      axleRows: [...formData.axleRows, { equipType: "Trailer", equipUnit: formData.selectedTrailerId, axleNum: formData.axleRows.length + 1, weight: "", spacing: "" }],
    });
  };

  const removeRow = (i: number) => {
    update({ axleRows: formData.axleRows.filter((_, idx) => idx !== i) });
  };

  const resetFromEquipment = () => {
    const allTractors = useStore.getState().tractors;
    const allTrailers = useStore.getState().trailers;
    const tractor = allTractors.find((t) => t.id === formData.selectedTractorId);
    const trailer = allTrailers.find((t) => t.id === formData.selectedTrailerId);
    const rows: AxleRow[] = [];
    const tractorAxles = tractor?.axles ?? [];
    const trailerAxles = trailer?.axles ?? [];
    tractorAxles.forEach((a, i) => {
      rows.push({ equipType: "Tractor", equipUnit: tractor!.id, axleNum: i + 1, weight: a.weight, spacing: a.spacing });
    });
    trailerAxles.forEach((a, i) => {
      rows.push({ equipType: "Trailer", equipUnit: trailer!.id, axleNum: tractorAxles.length + i + 1, weight: a.weight, spacing: a.spacing });
    });
    update({ axleRows: rows });
  };

  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-xl font-semibold mb-1">Axle Information</h2>
          <p className="text-slate-500 text-sm">Auto-populated from selected equipment. You can edit for this trip.</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Total Axle Weight</div>
          <div className="text-xl font-bold text-slate-900">{totalWeight.toLocaleString()} lbs</div>
        </div>
      </div>

      {/* Legal Load checkbox */}
      <label className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${formData.isLegalLoad ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"}`}>
        <Checkbox
          checked={formData.isLegalLoad}
          onCheckedChange={(v) => update({ isLegalLoad: !!v })}
          className="mt-0.5"
        />
        <div>
          <p className="font-semibold text-slate-800 text-sm">Legal Load</p>
          <p className="text-xs text-slate-500 mt-0.5">I confirm the axle weights and spacings shown below comply with legal limits for the selected states.</p>
        </div>
      </label>
      {!formData.isLegalLoad && (
        <div className="flex items-center gap-2 text-amber-700 text-sm bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Please confirm whether this is a legal load or review the axle configuration below.
        </div>
      )}

      {/* Axle table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700">{formData.axleRows.length} axles configured</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={resetFromEquipment} className="h-8 text-xs gap-1.5">
              <RotateCcw className="w-3 h-3" /> Reset from Equipment
            </Button>
            <Button size="sm" variant="outline" onClick={addRow} className="h-8 text-xs gap-1.5">
              <Plus className="w-3 h-3" /> Add Axle Row
            </Button>
          </div>
        </div>

        <div className="overflow-hidden border border-slate-200 rounded-lg">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-semibold text-slate-900 w-24">Equip Type</TableHead>
                <TableHead className="font-semibold text-slate-900 w-24">Unit</TableHead>
                <TableHead className="font-semibold text-slate-900 w-16 text-center">Axle #</TableHead>
                <TableHead className="font-semibold text-slate-900">Weight (lbs)</TableHead>
                <TableHead className="font-semibold text-slate-900">Spacing</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {formData.axleRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-400 py-8 text-sm">
                    No axle rows. Select equipment on the Equipment tab or click "+ Add Axle Row".
                  </TableCell>
                </TableRow>
              ) : (
                formData.axleRows.map((row, i) => (
                  <TableRow key={i} className={row.equipType === "Tractor" ? "bg-blue-50/30" : "bg-orange-50/20"}>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${row.equipType === "Tractor" ? "border-blue-300 text-blue-700" : "border-orange-300 text-orange-700"}`}>
                        {row.equipType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-slate-600">{row.equipUnit}</TableCell>
                    <TableCell className="text-center font-medium">{row.axleNum}</TableCell>
                    <TableCell>
                      <Input
                        value={row.weight}
                        onChange={(e) => updateRow(i, "weight", e.target.value)}
                        className="h-8 w-28 text-sm"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        value={row.spacing}
                        onChange={(e) => updateRow(i, "spacing", e.target.value)}
                        className="h-8 w-24 text-sm"
                            />
                    </TableCell>
                    <TableCell>
                      <button onClick={() => removeRow(i)} className="p-1 text-slate-300 hover:text-red-500 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

// ─── Step 6: Dimensions (unchanged) ──────────────────────────────────────────

function Step6() {
  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Dimensions & Weights</h2>
        <p className="text-slate-500 text-sm">Enter the load dimensions and calculate totals.</p>
      </div>
      <div className="overflow-hidden border border-slate-200 rounded-lg">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-semibold text-slate-900">Measurement</TableHead>
              <TableHead className="font-semibold text-slate-900">Load Only</TableHead>
              <TableHead className="font-semibold text-slate-900 bg-primary/5">Total (Truck + Trailer + Load)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">Weight (lbs)</TableCell>
              <TableCell><Input defaultValue="108,000" className="w-32" /></TableCell>
              <TableCell className="bg-primary/5"><Input defaultValue="156,000" className="w-32 font-bold" /></TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Height</TableCell>
              <TableCell><div className="flex items-center gap-2"><Input defaultValue="11" className="w-16" /> <span className="text-sm text-slate-500">ft</span><Input defaultValue="4" className="w-16" /> <span className="text-sm text-slate-500">in</span></div></TableCell>
              <TableCell className="bg-primary/5"><div className="flex items-center gap-2"><Input defaultValue="14" className="w-16 font-bold" /> <span className="text-sm text-slate-500">ft</span><Input defaultValue="2" className="w-16 font-bold" /> <span className="text-sm text-slate-500">in</span></div></TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Width</TableCell>
              <TableCell><div className="flex items-center gap-2"><Input defaultValue="12" className="w-16" /> <span className="text-sm text-slate-500">ft</span><Input defaultValue="6" className="w-16" /> <span className="text-sm text-slate-500">in</span></div></TableCell>
              <TableCell className="bg-primary/5"><div className="flex items-center gap-2"><Input defaultValue="12" className="w-16 font-bold" /> <span className="text-sm text-slate-500">ft</span><Input defaultValue="6" className="w-16 font-bold" /> <span className="text-sm text-slate-500">in</span></div></TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Length</TableCell>
              <TableCell><div className="flex items-center gap-2"><Input defaultValue="38" className="w-16" /> <span className="text-sm text-slate-500">ft</span><Input defaultValue="0" className="w-16" /> <span className="text-sm text-slate-500">in</span></div></TableCell>
              <TableCell className="bg-primary/5"><div className="flex items-center gap-2"><Input defaultValue="89" className="w-16 font-bold" /> <span className="text-sm text-slate-500">ft</span><Input defaultValue="0" className="w-16 font-bold" /> <span className="text-sm text-slate-500">in</span></div></TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Overhang</TableCell>
              <TableCell colSpan={2}>
                <div className="flex flex-wrap gap-6">
                  <div><label className="text-xs text-slate-500 mb-1 block">Front</label><div className="flex items-center gap-2"><Input defaultValue="0" className="w-16" /><span className="text-sm text-slate-500">ft</span><Input defaultValue="0" className="w-16" /><span className="text-sm text-slate-500">in</span></div></div>
                  <div><label className="text-xs text-slate-500 mb-1 block">Rear</label><div className="flex items-center gap-2"><Input defaultValue="4" className="w-16" /><span className="text-sm text-slate-500">ft</span><Input defaultValue="6" className="w-16" /><span className="text-sm text-slate-500">in</span></div></div>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ─── Google Maps Route Component ─────────────────────────────────────────────

function RouteMap({ pickup, delivery, stops = [], onStatesDetected, isLoaded }: {
  pickup: { address: string; city: string; state: string; latitude?: number; longitude?: number };
  delivery: { address: string; city: string; state: string; latitude?: number; longitude?: number };
  stops: Array<{ id: string; address: string; city: string; state: string; latitude?: number; longitude?: number }>;
  onStatesDetected: (states: string[], summary: string, isCustom?: boolean) => void;
  isLoaded: boolean;
}) {
  const [result, setResult] = useState<google.maps.DirectionsResult | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [detecting, setDetecting] = useState(false);
  const [routeError, setRouteError] = useState(false);
  const [isCustom, setIsCustom] = useState(false);
  const [dirRendererKey, setDirRendererKey] = useState(0);
  const extractionVersion = useRef(0);
  const rendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const suppressDirChangeRef = useRef(false);

  const stopsKey = stops.map((s) => `${s.latitude ?? s.city}|${s.longitude ?? s.state}`).join(",");

  useEffect(() => {
    if (!isLoaded || !pickup.city || !delivery.city) return;
    setRouteError(false);
    setResult(null);
    const origin = pickup.latitude && pickup.longitude
      ? new google.maps.LatLng(pickup.latitude, pickup.longitude)
      : `${pickup.city}, ${pickup.state}`;
    const destination = delivery.latitude && delivery.longitude
      ? new google.maps.LatLng(delivery.latitude, delivery.longitude)
      : `${delivery.city}, ${delivery.state}`;
    const waypoints = stops
      .filter((s) => s.city || s.address)
      .map((s) => ({
        location: s.latitude && s.longitude
          ? new google.maps.LatLng(s.latitude, s.longitude)
          : `${s.address ? s.address + ", " : ""}${s.city}, ${s.state}`,
        stopover: true,
      }));
    const svc = new google.maps.DirectionsService();
    svc.route({
      origin,
      destination,
      waypoints,
      optimizeWaypoints: false,
      travelMode: google.maps.TravelMode.DRIVING,
      provideRouteAlternatives: waypoints.length === 0,
    }, (res, status) => {
      if (status === "OK" && res) {
        setResult(res);
        setSelectedIdx(0);
        setIsCustom(false);
        setDirRendererKey((k) => k + 1);
        extractStates(res, 0, false);
      } else {
        setRouteError(true);
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, pickup.city, pickup.state, pickup.latitude, pickup.longitude, delivery.city, delivery.state, delivery.latitude, delivery.longitude, stopsKey]);

  async function extractStates(res: google.maps.DirectionsResult, idx: number, customDrag = false) {
    const route = res.routes[idx];
    if (!route) return;
    const myVersion = ++extractionVersion.current;
    setDetecting(true);
    try {
      // Use overview_path (encoded polyline — hundreds of evenly-spaced geographic
      // points) instead of navigation steps. Steps are turn-by-turn instructions;
      // a 300-mile straight interstate through TX/NM/AZ may be just 2–3 steps,
      // causing those states to be missed entirely even with dense step sampling.
      const path = route.overview_path;
      const n = Math.max(1, Math.floor(path.length / 60));
      const points: google.maps.LatLng[] = [
        ...path.filter((_, i) => i % n === 0),
        path[path.length - 1],
      ];
      const geocoder = new google.maps.Geocoder();
      const allEntries: { name: string; ptIdx: number }[] = [];
      await Promise.all(
        points.map(async (loc, ptIdx) => {
          try {
            const { results } = await geocoder.geocode({ location: loc });
            // Use only the best result per point (prefer exact administrative_area_level_1
            // result; fall back to first result). This prevents the same state being
            // pushed multiple times from a single geocode call at a border area.
            const best =
              results.find((r) => r.types.includes("administrative_area_level_1")) ??
              results[0];
            if (best) {
              const comp = best.address_components.find((c) =>
                c.types.includes("administrative_area_level_1")
              );
              if (comp) allEntries.push({ name: comp.long_name, ptIdx });
            }
          } catch {}
        })
      );
      // Ignore if a newer extraction was started while we were awaiting
      if (myVersion !== extractionVersion.current) return;
      allEntries.sort((a, b) => a.ptIdx - b.ptIdx);
      // Run-length encode: only collapse *consecutive* identical states.
      // If the route exits a state and later re-enters it, both occurrences are kept.
      const states: string[] = [];
      for (const { name } of allEntries) {
        if (states.length === 0 || states[states.length - 1] !== name) {
          states.push(name);
        }
      }
      onStatesDetected(states, route.summary, customDrag);
    } finally {
      if (myVersion === extractionVersion.current) setDetecting(false);
    }
  }

  function selectRoute(idx: number) {
    suppressDirChangeRef.current = true;
    setSelectedIdx(idx);
    setIsCustom(false);
    setDirRendererKey((k) => k + 1);
    setTimeout(() => { suppressDirChangeRef.current = false; }, 300);
    if (result) extractStates(result, idx, false);
  }

  if (!isLoaded) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400 text-sm gap-2">
        <div className="w-4 h-4 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
        Loading map…
      </div>
    );
  }

  const activeRoute = result?.routes[selectedIdx];
  const pinPositions: google.maps.LatLng[] = activeRoute
    ? [activeRoute.legs[0].start_location, ...activeRoute.legs.map((l) => l.end_location)]
    : [];
  function pinColor(i: number, total: number) {
    if (i === 0) return "#10b981";
    if (i === total - 1) return "#1e293b";
    return "#f59e0b";
  }
  function makePinUrl(label: string, fill: string) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38"><path d="M15 0C6.716 0 0 6.716 0 15c0 9.389 15 23 15 23S30 24.389 30 15C30 6.716 23.284 0 15 0z" fill="${fill}"/><circle cx="15" cy="15" r="8" fill="rgba(255,255,255,0.2)"/><text x="15" y="19.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="white">${label}</text></svg>`;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }

  return (
    <div className="relative h-full">
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%" }}
        zoom={5}
        center={{ lat: 39, lng: -98 }}
        options={{ zoomControl: true, streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
      >
        {/* Non-selected alternative route polylines */}
        {result?.routes.map((route, i) => i !== selectedIdx && (
          <Polyline
            key={i}
            path={route.overview_path}
            options={{
              strokeColor: "#94a3b8",
              strokeWeight: 3,
              strokeOpacity: 0.4,
              zIndex: i,
              clickable: true,
            }}
            onClick={() => selectRoute(i)}
          />
        ))}

        {/* Selected route — DirectionsRenderer with draggable enabled */}
        {result && (
          <DirectionsRenderer
            key={`dr-${selectedIdx}-${dirRendererKey}`}
            directions={result}
            options={{
              draggable: true,
              routeIndex: selectedIdx,
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: ROUTE_PALETTE[selectedIdx] ?? "#2563eb",
                strokeWeight: 6,
                strokeOpacity: 0.9,
                zIndex: 10,
              },
            }}
            onLoad={(renderer) => {
              rendererRef.current = renderer;
              renderer.addListener("directions_changed", () => {
                if (suppressDirChangeRef.current) return;
                const updatedDirs = renderer.getDirections();
                if (updatedDirs) {
                  setIsCustom(true);
                  extractStates(updatedDirs, 0, true);
                }
              });
            }}
            onUnmount={() => { rendererRef.current = null; }}
          />
        )}

        {/* Custom pin markers */}
        {pinPositions.map((pos, i) => (
          <Marker
            key={`pin-${i}`}
            position={pos}
            zIndex={20}
            icon={{
              url: makePinUrl(String.fromCharCode(65 + i), pinColor(i, pinPositions.length)),
              scaledSize: new google.maps.Size(30, 38),
              anchor: new google.maps.Point(15, 38),
            }}
          />
        ))}
      </GoogleMap>

      {/* Drag tip */}
      {result && !isCustom && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="bg-slate-900/80 text-white text-[11px] px-3 py-1.5 rounded-full shadow backdrop-blur-sm whitespace-nowrap">
            Drag the blue route line to adjust the road path — pickup, delivery & stops stay fixed
          </div>
        </div>
      )}

      {/* Custom route badge */}
      {isCustom && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="bg-amber-500 text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow whitespace-nowrap">
            ✎ Custom Route — edited by you · pickup &amp; delivery unchanged
          </div>
        </div>
      )}

      {/* Route selector badges */}
      {result && result.routes.length > 1 && (
        <div className="absolute top-2 left-2 flex flex-col gap-1.5 z-10">
          {result.routes.map((route, i) => {
            const totalSecs = route.legs.reduce((s, l) => s + (l.duration?.value ?? 0), 0);
            const durText = totalSecs > 3600
              ? `${Math.floor(totalSecs / 3600)}h ${Math.round((totalSecs % 3600) / 60)}m`
              : `${Math.round(totalSecs / 60)} mins`;
            return (
              <button
                key={i}
                onClick={() => selectRoute(i)}
                className={`text-xs px-3 py-1.5 rounded-lg shadow-md font-medium border transition-all text-left ${
                  i === selectedIdx
                    ? "text-white border-transparent"
                    : "bg-white text-slate-600 border-slate-200 hover:border-blue-400"
                }`}
                style={i === selectedIdx ? { backgroundColor: ROUTE_PALETTE[i] ?? "#2563eb" } : {}}
              >
                Route {i + 1} · via {route.summary} · {durText}
              </button>
            );
          })}
        </div>
      )}

      {/* Detecting states overlay */}
      {detecting && (
        <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1.5 bg-white/90 rounded-lg px-3 py-1.5 shadow text-xs text-slate-600 border border-slate-200">
          <div className="w-3 h-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
          Detecting states along route…
        </div>
      )}

      {routeError && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70">
          <p className="text-xs text-slate-500 bg-white rounded-lg px-3 py-2 shadow border border-slate-200">
            Could not load route — check city names in Step 2
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Step 7: State Information ────────────────────────────────────────────────

function Step7({ formData, update, isLoaded }: { formData: FormData; update: (p: Partial<FormData>) => void; isLoaded: boolean }) {
  const { toast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [addQuery, setAddQuery] = useState("");
  const addRef = useRef<HTMLDivElement>(null);

  const availableStates = ALL_STATE_NAMES.filter(
    (s) => s.toLowerCase().includes(addQuery.toLowerCase())
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (addRef.current && !addRef.current.contains(e.target as Node)) setAddOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const removeState = (removeIdx: number) => {
    const newStates = formData.selectedStates.filter((_, i) => i !== removeIdx);
    // Rebuild all dicts: skip the removed index and re-number remaining
    const rekey = <T,>(rec: Record<string, T>): Record<string, T> => {
      const out: Record<string, T> = {};
      let newI = 0;
      formData.selectedStates.forEach((_, i) => {
        if (i !== removeIdx) { if (rec[sk(i)] !== undefined) out[sk(newI)] = rec[sk(i)]; newI++; }
      });
      return out;
    };
    update({
      selectedStates: newStates,
      permitRequested:   rekey(formData.permitRequested),
      statePermitDates:  rekey(formData.statePermitDates),
      statePermitTypes:  rekey(formData.statePermitTypes),
      stateRouteInputs:  rekey(formData.stateRouteInputs),
    });
  };

  const addState = (state: string) => {
    const newIdx = formData.selectedStates.length;
    const abbr = STATE_ABBR[state] ?? state;
    update({
      selectedStates: [...formData.selectedStates, state],
      permitRequested:  { ...formData.permitRequested,  [sk(newIdx)]: true },
      stateRouteInputs: { ...formData.stateRouteInputs, [sk(newIdx)]: getDefaultRouteText(abbr, formData.pickup.city, formData.delivery.city) },
      statePermitTypes: { ...formData.statePermitTypes, [sk(newIdx)]: (STATE_PERMIT_TYPES[abbr] ?? DEFAULT_PERMIT_OPTIONS)[0] },
    });
    setAddQuery("");
    setAddOpen(false);
  };

  const handleStatesDetected = (mapStates: string[], _summary: string, isCustomDrag?: boolean) => {
    // Start with map-detected states (already run-length encoded in RouteMap)
    const states = [...mapStates];

    // Post-process: if the user has consecutive stops in the same state (e.g. FL → FL),
    // inject an extra occurrence for each additional same-state stop, because the map
    // won't detect a re-entry when the route stays within the state.
    const abbrToFull = (abbr: string) =>
      Object.entries(STATE_ABBR).find(([, v]) => v === abbr)?.[0];

    const stopSeq = [
      formData.pickup.state,
      ...formData.stops.map((s) => s.state),
      formData.delivery.state,
    ].filter(Boolean) as string[];

    for (let i = 0; i + 1 < stopSeq.length; i++) {
      const abbr = stopSeq[i];
      if (!abbr || abbr !== stopSeq[i + 1]) continue;
      const fullName = abbrToFull(abbr);
      if (!fullName) continue;
      const lastIdx = states.lastIndexOf(fullName);
      if (lastIdx >= 0 && states[lastIdx + 1] !== fullName) {
        states.splice(lastIdx + 1, 0, fullName);
      }
    }

    const newRouteInputs: Record<string, string>   = {};
    const newPermitRequested: Record<string, boolean> = {};
    const newPermitTypes: Record<string, string>   = {};
    const newPermitDates: Record<string, string>   = {};

    if (isCustomDrag) {
      // ── Merge: preserve existing permit selections for states that remain ──
      // Build lookup: state full-name + occurrence-number → old values
      const occCount: Record<string, number> = {};
      const oldByKey: Record<string, { req: boolean; type: string; date: string }> = {};
      formData.selectedStates.forEach((state, i) => {
        occCount[state] = (occCount[state] ?? 0) + 1;
        const key = `${state}|${occCount[state]}`;
        oldByKey[key] = {
          req:  formData.permitRequested[sk(i)] ?? true,
          type: formData.statePermitTypes[sk(i)] ?? "",
          date: formData.statePermitDates[sk(i)] ?? "",
        };
      });

      const newOccCount: Record<string, number> = {};
      states.forEach((s, i) => {
        const abbr = STATE_ABBR[s] ?? s;
        newOccCount[s] = (newOccCount[s] ?? 0) + 1;
        const key = `${s}|${newOccCount[s]}`;
        const old = oldByKey[key];
        newRouteInputs[sk(i)]     = getDefaultRouteText(abbr, formData.pickup.city, formData.delivery.city);
        newPermitRequested[sk(i)] = old ? old.req  : true;
        newPermitTypes[sk(i)]     = old ? old.type : (STATE_PERMIT_TYPES[abbr] ?? DEFAULT_PERMIT_OPTIONS)[0];
        newPermitDates[sk(i)]     = old ? old.date : "";
      });

      // Toast: route updated
      toast({
        title: "Route updated",
        description: "States, mileage, and requested routes refreshed. Pickup, delivery, and stops were not changed.",
        duration: 4000,
      });

      // Additional warning if the state list changed
      const oldSet  = new Set(formData.selectedStates);
      const newSet  = new Set(states);
      const added   = states.filter((s) => !oldSet.has(s));
      const removed = formData.selectedStates.filter((s) => !newSet.has(s));
      if (added.length > 0 || removed.length > 0) {
        const oldAbbrs = [...new Set(formData.selectedStates.map((s) => STATE_ABBR[s] ?? s))].join(", ");
        const newAbbrs = [...new Set(states.map((s) => STATE_ABBR[s] ?? s))].join(", ");
        toast({
          title: "Route states changed",
          description: `From: ${oldAbbrs}\nTo: ${newAbbrs}\nPlease review permit selections.`,
          duration: 6000,
        });
      }

      update({
        selectedStates: states,
        stateRouteInputs: newRouteInputs,
        permitRequested: newPermitRequested,
        statePermitTypes: newPermitTypes,
        statePermitDates: newPermitDates,
        isCustomRoute: true,
      });
    } else {
      // ── Standard: replace everything ──
      states.forEach((s, i) => {
        const abbr = STATE_ABBR[s] ?? s;
        newRouteInputs[sk(i)]     = getDefaultRouteText(abbr, formData.pickup.city, formData.delivery.city);
        newPermitRequested[sk(i)] = true;
        newPermitTypes[sk(i)]     = (STATE_PERMIT_TYPES[abbr] ?? DEFAULT_PERMIT_OPTIONS)[0];
      });
      update({
        selectedStates: states,
        stateRouteInputs: newRouteInputs,
        permitRequested: newPermitRequested,
        statePermitTypes: newPermitTypes,
        isCustomRoute: false,
      });
    }
  };

  const setPermitDate = (idx: number, val: string) =>
    update({ statePermitDates: { ...formData.statePermitDates, [sk(idx)]: val } });

  const setRouteInput = (idx: number, val: string) =>
    update({ stateRouteInputs: { ...formData.stateRouteInputs, [sk(idx)]: val } });

  const setPermitType = (idx: number, val: string) =>
    update({ statePermitTypes: { ...formData.statePermitTypes, [sk(idx)]: val } });

  const togglePermitRequested = (idx: number, checked: boolean) =>
    update({ permitRequested: { ...formData.permitRequested, [sk(idx)]: checked } });

  const anyPermitRequested = formData.selectedStates.some((_, i) => formData.permitRequested[sk(i)]);

  const applyRouteVariant = (variantName: string) => {
    const states = ROUTE_VARIANTS[variantName];
    if (!states) return;
    const newRouteInputs: Record<string, string>  = {};
    const newPermitRequested: Record<string, boolean> = {};
    const newPermitTypes: Record<string, string>  = {};
    states.forEach((s, i) => {
      const abbr = STATE_ABBR[s] ?? s;
      newRouteInputs[sk(i)]    = getDefaultRouteText(abbr, formData.pickup.city, formData.delivery.city);
      newPermitRequested[sk(i)] = true;
      newPermitTypes[sk(i)]    = (STATE_PERMIT_TYPES[abbr] ?? DEFAULT_PERMIT_OPTIONS)[0];
    });
    update({ selectedStates: states, stateRouteInputs: newRouteInputs, permitRequested: newPermitRequested, statePermitTypes: newPermitTypes, isCustomRoute: false });
  };

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">State Information</h2>
        <p className="text-slate-500 text-sm">Pick a route — states are auto-detected in travel order. Check "Get Permit?" for each state you need filed.</p>
      </div>

      {/* Route Variant Presets */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-slate-600 shrink-0">Quick Presets:</span>
        {Object.keys(ROUTE_VARIANTS).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => applyRouteVariant(name)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-primary/30 hover:text-primary transition-all font-medium text-slate-700"
          >
            {name}
          </button>
        ))}
        {formData.isCustomRoute && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-800 border border-amber-300">
            ✎ Custom Route — edited by you
          </span>
        )}
      </div>

      {/* Full-width map */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">Select Route</h3>
          <p className="text-xs text-slate-400 italic">Pickup, delivery &amp; stops stay fixed — drag the route line to adjust only the road path</p>
        </div>
        <div className="border border-slate-200 rounded-xl overflow-hidden" style={{ height: "340px" }}>
          <RouteMap
            pickup={formData.pickup}
            delivery={formData.delivery}
            stops={formData.stops}
            onStatesDetected={handleStatesDetected}
            isLoaded={isLoaded}
          />
        </div>
        <p className="text-xs text-slate-400">Click a route badge or a line on the map to switch routes. States update automatically in travel order.</p>
      </div>

      {/* States chips */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-700">Route States (in travel order)</h3>
        <div className="flex flex-wrap gap-2 min-h-[44px] p-2.5 border border-slate-200 rounded-lg bg-slate-50 items-center">
          {formData.selectedStates.map((state, idx) => {
            const abbr = STATE_ABBR[state] ?? state;
            const dupe = isDupeState(formData.selectedStates, idx);
            const occ  = stateOccurrence(formData.selectedStates, idx);
            return (
              <span
                key={idx}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                  formData.permitRequested[sk(idx)] ? "bg-blue-600 text-white" : "bg-slate-300 text-slate-600"
                } ${dupe ? "ring-2 ring-amber-400 ring-offset-1" : ""}`}
              >
                {abbr}
                {dupe && <span className="opacity-80 font-bold">×{occ}</span>}
                <button onClick={() => removeState(idx)} className="hover:opacity-70 rounded-full p-0.5 transition-opacity">
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
          <div className="relative" ref={addRef}>
            <button
              onClick={() => { setAddOpen((v) => !v); setAddQuery(""); }}
              className="inline-flex items-center gap-1 px-2.5 py-1 border-2 border-dashed border-slate-300 text-slate-500 rounded-full text-xs font-medium hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              <Plus className="w-3 h-3" /> Add State
            </button>
            {addOpen && (
              <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-xl shadow-xl border border-slate-200 z-20 overflow-hidden">
                <div className="p-2 border-b border-slate-100">
                  <input
                    autoFocus
                    value={addQuery}
                    onChange={(e) => setAddQuery(e.target.value)}
                    placeholder="Search state…"
                    className="w-full text-sm px-2 py-1 rounded-lg border border-slate-200 outline-none focus:border-blue-400"
                  />
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {availableStates.length === 0 && (
                    <p className="text-xs text-slate-400 p-3 text-center">No states found</p>
                  )}
                  {availableStates.map((s) => {
                    const alreadyOnRoute = formData.selectedStates.includes(s);
                    return (
                      <button
                        key={s}
                        onClick={() => addState(s)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center justify-between gap-2"
                      >
                        <span className="flex items-center gap-1.5">
                          {s}
                          {alreadyOnRoute && (
                            <span className="text-[10px] px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded font-medium">+ again</span>
                          )}
                        </span>
                        <span className="text-xs text-slate-400 font-mono shrink-0">{STATE_ABBR[s]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Validation errors */}
      {formData.selectedStates.length === 0 && (
        <p className="text-sm text-red-600 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5" /> At least one route state is required.
        </p>
      )}
      {formData.selectedStates.length > 0 && !anyPermitRequested && (
        <p className="text-sm text-red-600 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5" /> Select at least one state to request a permit.
        </p>
      )}

      {/* State route table */}
      {formData.selectedStates.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-700">State Route Details</h3>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="font-semibold text-slate-900 w-28">Get Permit?</TableHead>
                  <TableHead className="font-semibold text-slate-900 w-10 text-center">#</TableHead>
                  <TableHead className="font-semibold text-slate-900">State</TableHead>
                  <TableHead className="font-semibold text-slate-900">Permit Date</TableHead>
                  <TableHead className="font-semibold text-slate-900">Permit Type</TableHead>
                  <TableHead className="font-semibold text-slate-900">Requested Route</TableHead>
                  <TableHead className="font-semibold text-slate-900 w-40">Filing Method</TableHead>
                  <TableHead className="font-semibold text-slate-900">Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {formData.selectedStates.map((state, idx) => {
                  const abbr = STATE_ABBR[state] ?? state;
                  const requested = !!formData.permitRequested[sk(idx)];
                  const rpaSupported = RPA_STATES.has(abbr);
                  const dupe = isDupeState(formData.selectedStates, idx);
                  const occ  = stateOccurrence(formData.selectedStates, idx);
                  return (
                    <TableRow
                      key={idx}
                      className={[
                        !requested ? "bg-slate-50/60 opacity-70" : "",
                        dupe ? "border-l-4 border-l-amber-400" : "",
                      ].join(" ")}
                    >
                      <TableCell>
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <Checkbox
                            checked={requested}
                            onCheckedChange={(v) => togglePermitRequested(idx, !!v)}
                          />
                          <span className={`text-xs font-medium ${requested ? "text-emerald-700" : "text-slate-400"}`}>
                            {requested ? "Yes" : "No"}
                          </span>
                        </label>
                      </TableCell>
                      <TableCell className="text-center text-slate-500 font-medium text-sm">{idx + 1}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge className="bg-blue-600 text-white shrink-0">{abbr}</Badge>
                          {dupe && (
                            <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50 text-[10px] font-semibold shrink-0">
                              Pass {occ}
                            </Badge>
                          )}
                          <span className="text-xs text-slate-500 hidden sm:block">{state}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          className="h-8 text-sm w-36"
                          value={formData.statePermitDates[sk(idx)] ?? ""}
                          onChange={(e) => setPermitDate(idx, e.target.value)}
                          disabled={!requested}
                        />
                      </TableCell>
                      <TableCell className="min-w-[160px]">
                        <select
                          value={formData.statePermitTypes[sk(idx)] ?? ""}
                          onChange={(e) => setPermitType(idx, e.target.value)}
                          disabled={!requested}
                          className="h-8 w-full text-xs px-2 rounded-md border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 disabled:bg-slate-50"
                        >
                          {(STATE_PERMIT_TYPES[abbr] ?? DEFAULT_PERMIT_OPTIONS).map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell className="max-w-[240px]">
                        <Input
                          className="h-8 text-sm"
                          value={formData.stateRouteInputs[sk(idx)] ?? ""}
                          onChange={(e) => setRouteInput(idx, e.target.value)}
                          placeholder="Enter requested route…"
                          disabled={!requested}
                        />
                      </TableCell>
                      <TableCell>
                        {!requested ? (
                          <span className="text-xs text-slate-400 italic">No permit requested</span>
                        ) : rpaSupported ? (
                          <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-medium">RPA Supported</Badge>
                        ) : (
                          <Badge variant="outline" className="text-slate-600 border-slate-300 text-xs">Manual / Future Automation</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {!requested
                          ? "No permit requested"
                          : rpaSupported
                          ? "RPA filing if no annual permit"
                          : "Manual filing required"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Step 8: Coverage Check ───────────────────────────────────────────────────

function Step8({ formData }: { formData: FormData }) {
  const requestedStates = formData.selectedStates;
  const notRequestedStates: string[] = [];

  type CoverageInfo = {
    permit: string; truckMatch: boolean; trailerMatch: boolean;
    status: string; color: string; action: string;
  };

  function getCoverageInfo(state: string): CoverageInfo | null {
    const abbr = STATE_ABBR[state] ?? state;
    if (abbr === "TX") return { permit: "TX-ANN-88421", truckMatch: true,  trailerMatch: true,  status: "Covered",          color: "purple", action: "No new filing"    };
    if (abbr === "CA") return { permit: "CA-ANN-44192", truckMatch: true,  trailerMatch: false, status: "Trailer Mismatch", color: "orange", action: "Create RPA filing" };
    if (abbr === "FL") return { permit: "FL-ANN-30211", truckMatch: true,  trailerMatch: true,  status: "RPA Job Created",  color: "blue",   action: "RPA filing queued" };
    if (abbr === "OK") return { permit: "OK-ANN-73101", truckMatch: true,  trailerMatch: true,  status: "RPA Job Created",  color: "blue",   action: "RPA filing queued" };
    if (abbr === "IL") return { permit: "IL-ANN-60601", truckMatch: true,  trailerMatch: true,  status: "RPA Job Created",  color: "blue",   action: "RPA filing queued" };
    if (abbr === "WA") return { permit: "WA-ANN-98101", truckMatch: true,  trailerMatch: true,  status: "RPA Job Created",  color: "blue",   action: "RPA filing queued" };
    if (abbr === "OH") return { permit: "OH-ANN-43201", truckMatch: true,  trailerMatch: true,  status: "RPA Job Created",  color: "blue",   action: "RPA filing queued" };
    return null;
  }

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Permit Coverage Check</h2>
        <p className="text-slate-500 text-sm">Evaluating trip parameters against active annual permits for selected states.</p>
      </div>

      {requestedStates.length === 0 ? (
        <div className="p-10 text-center text-slate-400 border border-slate-200 rounded-lg">
          <p className="text-sm">No states selected for permit filing. Go back to Step 7 and check "Get Permit?" for at least one state.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-sm">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="font-semibold text-slate-900 w-16">State</TableHead>
                  <TableHead className="font-semibold text-slate-900">Annual Permit</TableHead>
                  <TableHead className="font-semibold text-slate-900">Truck Match</TableHead>
                  <TableHead className="font-semibold text-slate-900">Trailer Match</TableHead>
                  <TableHead className="font-semibold text-slate-900">Coverage</TableHead>
                  <TableHead className="font-semibold text-slate-900 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requestedStates.map((state, idx) => {
                  const abbr = STATE_ABBR[state] ?? state;
                  const info = getCoverageInfo(state);
                  const dupe = isDupeState(requestedStates, idx);
                  const occ  = stateOccurrence(requestedStates, idx);
                  const stateCell = (
                    <TableCell>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge variant="outline" className="font-bold">{abbr}</Badge>
                        {dupe && (
                          <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50 text-[10px] font-semibold">
                            Pass {occ}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  );
                  if (!info) {
                    return (
                      <TableRow key={idx} className={dupe ? "border-l-4 border-l-amber-400" : ""}>
                        {stateCell}
                        <TableCell className="text-slate-400 text-sm italic">No annual permit on file</TableCell>
                        <TableCell className="text-slate-400 text-sm">—</TableCell>
                        <TableCell className="text-slate-400 text-sm">—</TableCell>
                        <TableCell><StatusBadge status="No Automation Yet" color="gray" /></TableCell>
                        <TableCell className="text-right text-sm text-slate-500">Manual / Future Automation</TableCell>
                      </TableRow>
                    );
                  }
                  return (
                    <TableRow key={idx} className={[info.color === "orange" ? "bg-orange-50/30" : "", dupe ? "border-l-4 border-l-amber-400" : ""].join(" ")}>
                      {stateCell}
                      <TableCell className="font-medium text-slate-900">{info.permit}</TableCell>
                      <TableCell>
                        <span className="text-emerald-600 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Yes — T-104
                        </span>
                      </TableCell>
                      <TableCell>
                        {info.trailerMatch ? (
                          <span className="text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Yes — RGN-55</span>
                        ) : (
                          <span className="text-red-600 font-medium flex items-center gap-1 text-xs"><Info className="w-3 h-3" /> No (expects STEP-48)</span>
                        )}
                      </TableCell>
                      <TableCell><StatusBadge status={info.status} color={info.color} /></TableCell>
                      <TableCell className="text-right text-sm font-semibold text-primary">{info.action}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Detail cards for RPA states only */}
          {requestedStates.some((s) => RPA_STATES.has(STATE_ABBR[s] ?? s)) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requestedStates.some((s) => (STATE_ABBR[s] ?? s) === "TX") && (
                <Card className="border-purple-200 bg-purple-50 shadow-sm">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-purple-900 mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Texas — Covered</h4>
                    <p className="text-sm text-purple-800 mb-3">Truck T-104 and trailer RGN-55 match annual permit TX-ANN-88421. Dimensions within limits.</p>
                    <Badge variant="outline" className="bg-white border-purple-200 text-purple-700">No duplicate Texas filing.</Badge>
                  </CardContent>
                </Card>
              )}
              {requestedStates.some((s) => (STATE_ABBR[s] ?? s) === "CA") && (
                <Card className="border-orange-200 bg-orange-50 shadow-sm">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-orange-900 mb-2 flex items-center gap-2"><Info className="w-4 h-4" /> California — Filing Required</h4>
                    <p className="text-sm text-orange-800 mb-3">CA permit CA-ANN-44192 expects trailer STEP-48, but RGN-55 is selected. New CA filing required.</p>
                    <Badge variant="outline" className="bg-white border-orange-200 text-orange-700">California RPA job created after submit.</Badge>
                  </CardContent>
                </Card>
              )}
              {requestedStates.some((s) => (STATE_ABBR[s] ?? s) === "FL") && (
                <Card className="border-blue-200 bg-blue-50 shadow-sm">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Florida — RPA Supported</h4>
                    <p className="text-sm text-blue-800 mb-3">Florida portal is covered by RPA automation. A filing job will be dispatched automatically on submit.</p>
                    <Badge variant="outline" className="bg-white border-blue-200 text-blue-700">FloridaPortalAdapter queued after submit.</Badge>
                  </CardContent>
                </Card>
              )}
              {requestedStates.some((s) => (STATE_ABBR[s] ?? s) === "OK") && (
                <Card className="border-blue-200 bg-blue-50 shadow-sm">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Oklahoma — RPA Supported</h4>
                    <p className="text-sm text-blue-800 mb-3">Oklahoma portal is covered by RPA automation. A filing job will be dispatched automatically on submit.</p>
                    <Badge variant="outline" className="bg-white border-blue-200 text-blue-700">OklahomaPortalAdapter queued after submit.</Badge>
                  </CardContent>
                </Card>
              )}
              {requestedStates.some((s) => (STATE_ABBR[s] ?? s) === "IL") && (
                <Card className="border-blue-200 bg-blue-50 shadow-sm">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Illinois (Chicago) — RPA Supported</h4>
                    <p className="text-sm text-blue-800 mb-3">Illinois portal is covered by RPA automation. A filing job will be dispatched automatically on submit.</p>
                    <Badge variant="outline" className="bg-white border-blue-200 text-blue-700">IllinoisPortalAdapter queued after submit.</Badge>
                  </CardContent>
                </Card>
              )}
              {requestedStates.some((s) => (STATE_ABBR[s] ?? s) === "WA") && (
                <Card className="border-blue-200 bg-blue-50 shadow-sm">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Washington — RPA Supported</h4>
                    <p className="text-sm text-blue-800 mb-3">Washington portal is covered by RPA automation. A filing job will be dispatched automatically on submit.</p>
                    <Badge variant="outline" className="bg-white border-blue-200 text-blue-700">WashingtonPortalAdapter queued after submit.</Badge>
                  </CardContent>
                </Card>
              )}
              {requestedStates.some((s) => (STATE_ABBR[s] ?? s) === "OH") && (
                <Card className="border-blue-200 bg-blue-50 shadow-sm">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Ohio — RPA Supported</h4>
                    <p className="text-sm text-blue-800 mb-3">Ohio portal is covered by RPA automation. A filing job will be dispatched automatically on submit.</p>
                    <Badge variant="outline" className="bg-white border-blue-200 text-blue-700">OhioPortalAdapter queued after submit.</Badge>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </>
      )}

      {/* States with no permit requested */}
      {notRequestedStates.length > 0 && (
        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Route passes through — no permit requested</p>
          {notRequestedStates.map((state) => (
            <div key={state} className="flex items-center gap-2 text-sm text-slate-500">
              <span className="font-mono text-xs bg-slate-200 rounded px-1.5 py-0.5 shrink-0">{STATE_ABBR[state] ?? state}</span>
              Route passes through this state, but no permit was requested.
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Step 9: Review & Submit ──────────────────────────────────────────────────

function Step9({ formData }: { formData: FormData }) {
  const allTractors = useStore((s) => s.tractors);
  const allTrailers = useStore((s) => s.trailers);
  const companies = useStore((s) => s.companies);
  const selectedCompanyId = useStore((s) => s.selectedCompanyId);
  const tractor = allTractors.find((t) => t.id === formData.selectedTractorId);
  const trailer = allTrailers.find((t) => t.id === formData.selectedTrailerId);
  const activeCompany = companies.find((c) => c.id === selectedCompanyId);
  const totalAxleWt = axlesTotal(formData.axleRows);

  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in slide-in-from-bottom-4">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckSquare className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Review & Submit</h2>
        <p className="text-slate-500">Review the trip summary before submitting.</p>
      </div>

      {/* Load Pro ID banner */}
      <div className="p-3 bg-slate-900 rounded-xl flex items-center justify-between">
        <span className="text-xs text-slate-400 font-medium">Load Pro ID</span>
        <span className="text-base font-mono font-bold text-white">{formData.loadProId}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Trip summary */}
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900 border-b pb-2">Trip Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Company:</span><span className="font-medium text-right">{activeCompany?.name ?? "—"}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Trip Name:</span><span className="font-medium text-right">{formData.tripName}</span></div>
            {formData.bolNumber && <div className="flex justify-between"><span className="text-slate-500">BOL Number:</span><span className="font-medium text-right">{formData.bolNumber}</span></div>}
            <div className="flex justify-between"><span className="text-slate-500">Permit Types:</span><span className="font-medium text-right">{formData.permitTypes.join(", ") || "—"}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Contact:</span><span className="font-medium text-right">{formData.contactName}</span></div>
            {formData.contactEmail && <div className="flex justify-between"><span className="text-slate-500">Email:</span><span className="font-medium text-right text-xs">{formData.contactEmail}</span></div>}
            {formData.contactPhone && <div className="flex justify-between"><span className="text-slate-500">Phone:</span><span className="font-medium text-right">{formData.contactPhone}</span></div>}
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-500">Pickup:</span>
              <span className="font-medium text-right text-xs">{formData.pickup.address || formData.pickup.city}{formData.pickup.state ? `, ${formData.pickup.state}` : ""} {formData.pickup.zip}</span>
              {formData.pickup.latitude != null && <span className="text-[10px] text-slate-400 font-mono text-right">Lat {formData.pickup.latitude.toFixed(4)}, Lng {formData.pickup.longitude?.toFixed(4)}</span>}
              {formData.pickup.googlePlaceId && <span className="text-[9px] text-slate-300 font-mono text-right truncate">ID: {formData.pickup.googlePlaceId}</span>}
            </div>
            {formData.stops.map((stop, i) => (
              <div key={stop.id} className="flex flex-col gap-0.5">
                <span className="text-slate-500">Stop {i + 1} ({stop.stopType}):</span>
                <span className="font-medium text-right text-xs">{stop.address || stop.city || "—"}{stop.state ? `, ${stop.state}` : ""} {stop.zip}</span>
                {stop.latitude != null && <span className="text-[10px] text-slate-400 font-mono text-right">Lat {stop.latitude.toFixed(4)}, Lng {stop.longitude?.toFixed(4)}</span>}
              </div>
            ))}
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-500">Delivery:</span>
              <span className="font-medium text-right text-xs">{formData.delivery.address || formData.delivery.city}{formData.delivery.state ? `, ${formData.delivery.state}` : ""} {formData.delivery.zip}</span>
              {formData.delivery.latitude != null && <span className="text-[10px] text-slate-400 font-mono text-right">Lat {formData.delivery.latitude.toFixed(4)}, Lng {formData.delivery.longitude?.toFixed(4)}</span>}
              {formData.delivery.googlePlaceId && <span className="text-[9px] text-slate-300 font-mono text-right truncate">ID: {formData.delivery.googlePlaceId}</span>}
            </div>
            <div className="flex justify-between"><span className="text-slate-500">Start Date:</span><span className="font-medium text-right">{formData.permitStartDate}</span></div>
          </div>
        </div>

        {/* Equipment & Load */}
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900 border-b pb-2">Equipment & Load</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Tractor:</span><span className="font-medium">{formData.selectedTractorId} — {tractor?.make ?? ""}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Trailer:</span><span className="font-medium">{formData.selectedTrailerId} — {trailer?.make ?? ""}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Load:</span><span className="font-medium text-right">{formData.loadDescription || "—"}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Legal Load:</span>
              <span className={`font-semibold ${formData.isLegalLoad ? "text-emerald-600" : "text-amber-600"}`}>
                {formData.isLegalLoad ? "Yes — Confirmed" : "Not Confirmed"}
              </span>
            </div>
            {tractor?.mpg && <div className="flex justify-between"><span className="text-slate-500">Tractor MPG:</span><span className="font-medium">{tractor.mpg} mpg</span></div>}
            <div className="flex justify-between"><span className="text-slate-500">Total Axle Wt:</span><span className="font-medium">{totalAxleWt.toLocaleString()} lbs ({formData.axleRows.length} axles)</span></div>
          </div>
        </div>

        {/* Route states */}
        <div className="space-y-3">
          <div className="border-b pb-2 flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-slate-900">Route States</h3>
            {formData.isCustomRoute && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
                ✎ Custom Route — edited by user
              </span>
            )}
          </div>
          <div className="space-y-1.5 text-sm">
            {formData.selectedStates.length === 0 ? (
              <p className="text-slate-400 italic">No states on route.</p>
            ) : (
              formData.selectedStates.map((state, idx) => {
                const abbr = STATE_ABBR[state] ?? state;
                const requested = !!formData.permitRequested[sk(idx)];
                const rpaSupported = RPA_STATES.has(abbr);
                const dupe = isDupeState(formData.selectedStates, idx);
                const occ  = stateOccurrence(formData.selectedStates, idx);
                return (
                  <div key={idx} className={`flex items-start justify-between gap-2 ${dupe ? "pl-1.5 border-l-2 border-amber-400" : ""}`}>
                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      <span className="text-slate-400 text-xs w-4">{idx + 1}.</span>
                      <Badge className="bg-blue-600 text-white text-xs">{abbr}</Badge>
                      {dupe && <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 px-1 rounded">Pass {occ}</span>}
                    </div>
                    <div className="text-right">
                      {requested ? (
                        <>
                          <p className="text-xs font-medium text-slate-700">{formData.statePermitTypes[sk(idx)] ?? "Single Trip"}</p>
                          <p className="text-[10px] text-slate-400">{rpaSupported ? "RPA Supported" : "Manual Filing"}</p>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No Permit Requested</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Dimensions summary */}
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900 border-b pb-2">Dimensions</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Total Weight:</span><span className="font-medium">156,000 lbs</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Total Height:</span><span className="font-medium">14 ft 2 in</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Total Width:</span><span className="font-medium">12 ft 6 in</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Total Length:</span><span className="font-medium">89 ft 0 in</span></div>
          </div>
        </div>
      </div>

      {/* Execution plan */}
      <div className="pt-4 border-t border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-3">Filing Execution Plan</h3>
        {formData.selectedStates.length === 0 ? (
          <p className="text-slate-400 text-sm italic">No route states — go back to Step 7.</p>
        ) : (
          <div className="space-y-2">
            {formData.selectedStates.map((state, idx) => {
              const abbr = STATE_ABBR[state] ?? state;
              const requested = !!formData.permitRequested[sk(idx)];
              const dupe = isDupeState(formData.selectedStates, idx);
              const occ  = stateOccurrence(formData.selectedStates, idx);
              const dupeTag = dupe ? (
                <span className="text-[10px] text-amber-700 font-semibold bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded">Pass {occ}</span>
              ) : null;
              if (!requested) {
                return (
                  <div key={idx} className={`flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg opacity-60 ${dupe ? "border-l-4 border-l-amber-400" : ""}`}>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-bold text-slate-400">{abbr}</Badge>
                      {dupeTag}
                      <span className="text-sm text-slate-400">{state}</span>
                    </div>
                    <StatusBadge status="No Permit Requested" color="gray" />
                  </div>
                );
              }
              if (abbr === "TX") {
                return (
                  <div key={idx} className={`flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg ${dupe ? "border-l-4 border-l-amber-400" : ""}`}>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-bold">TX</Badge>
                      {dupeTag}
                      <span className="font-medium text-slate-700">Texas Permit</span>
                    </div>
                    <StatusBadge status="Covered by Annual Permit — No RPA job" color="purple" />
                  </div>
                );
              }
              if (abbr === "CA") {
                return (
                  <div key={idx} className={`flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg ${dupe ? "border-l-4 border-l-amber-400" : ""}`}>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-bold">CA</Badge>
                      {dupeTag}
                      <span className="font-medium text-slate-700">California Permit</span>
                    </div>
                    <StatusBadge status="Trailer Mismatch — Create RPA job" color="orange" />
                  </div>
                );
              }
              if (RPA_STATES.has(abbr)) {
                return (
                  <div key={idx} className={`flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-lg ${dupe ? "border-l-4 border-l-amber-400" : ""}`}>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-bold">{abbr}</Badge>
                      {dupeTag}
                      <span className="font-medium text-slate-700">{state} Permit</span>
                    </div>
                    <StatusBadge status="RPA Job Created" color="green" />
                  </div>
                );
              }
              return (
                <div key={idx} className={`flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg ${dupe ? "border-l-4 border-l-amber-400" : ""}`}>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-bold">{abbr}</Badge>
                    {dupeTag}
                    <span className="font-medium text-slate-700">{state} Permit</span>
                  </div>
                  <StatusBadge status="Manual Filing Required" color="gray" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
