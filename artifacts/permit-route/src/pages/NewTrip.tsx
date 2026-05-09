import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useLoadScript, GoogleMap, Polyline } from "@react-google-maps/api";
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
  pickup: { address: string; city: string; state: string; zip: string };
  delivery: { address: string; city: string; state: string; zip: string };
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

const RPA_STATES = new Set(["TX", "CA"]);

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
  const [axles, setAxles] = useState<{ weight: string; spacing: string }[]>([{ weight: "", spacing: "—" }]);
  const [error, setError] = useState("");

  function reset() {
    setUnit(""); setYear(""); setMake(""); setPlate(""); setLicenseState("TX");
    setVin(""); setStatus("Active"); setAxles([{ weight: "", spacing: "—" }]); setError("");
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
      axles: axles.map((a, i): AxleInfo => ({ weight: a.weight || "0", spacing: i === 0 ? "—" : a.spacing })),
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
                    value={i === 0 ? "—" : axle.spacing}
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
  const [axles, setAxles] = useState<{ weight: string; spacing: string }[]>([{ weight: "", spacing: "—" }]);
  const [error, setError] = useState("");

  function reset() {
    setUnit(""); setYear(""); setMake(""); setPlate(""); setLicenseState("TX");
    setSerial(""); setLength(""); setType("Flatbed"); setStatus("Active");
    setAxles([{ weight: "", spacing: "—" }]); setError("");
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
      axles: axles.map((a, i): AxleInfo => ({ weight: a.weight || "0", spacing: i === 0 ? "—" : a.spacing })),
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
                    value={i === 0 ? "—" : axle.spacing}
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

// ─── Main Component ───────────────────────────────────────────────────────────

export default function NewTrip() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);

  const allTractors = useStore((s) => s.tractors);
  const allTrailers = useStore((s) => s.trailers);
  const activeTractors = allTractors.filter((t) => t.status === "Active");
  const activeTrailers = allTrailers.filter((t) => t.status === "Active");

  const [formData, setFormData] = useState<FormData>({
    loadProId: generateLoadProId(),
    tripName: "Lewis Center OH to Fresno CA Excavator Move",
    permitTypes: ["Oversized", "Overweight"],
    permitStartDate: "2026-05-10",
    contactName: "Michael Carter",
    pickup:   { address: "7975 Holderman St", city: "Lewis Center", state: "OH", zip: "43035" },
    delivery: { address: "5396 North Reese Avenue", city: "Fresno",  state: "CA", zip: "93722" },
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
  });

  const update = (patch: Partial<FormData>) => setFormData((prev) => ({ ...prev, ...patch }));

  // Auto-populate axle rows from selected equipment
  useEffect(() => {
    const tractor = allTractors.find((t) => t.id === formData.selectedTractorId);
    const trailer = allTrailers.find((t) => t.id === formData.selectedTrailerId);
    const rows: AxleRow[] = [];
    (tractor?.axles ?? []).forEach((a, i) => {
      rows.push({ equipType: "Tractor", equipUnit: tractor!.id, axleNum: i + 1, weight: a.weight, spacing: a.spacing });
    });
    (trailer?.axles ?? []).forEach((a, i) => {
      rows.push({ equipType: "Trailer", equipUnit: trailer!.id, axleNum: i + 1, weight: a.weight, spacing: a.spacing });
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
          {currentStep === 2 && <Step2 formData={formData} update={update} />}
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
          {currentStep === 7 && <Step7 formData={formData} update={update} />}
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
                  !formData.selectedStates.some((s) => formData.permitRequested[s])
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
            <Input defaultValue="Lone Star Heavy Haul LLC" disabled className="bg-slate-50" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Contact Name</label>
            <Input value={formData.contactName} onChange={(e) => update({ contactName: e.target.value })} />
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

// ─── Step 2: Pickup & Delivery ────────────────────────────────────────────────

function Step2({ formData, update }: { formData: FormData; update: (p: Partial<FormData>) => void }) {
  const setPickup = (p: Partial<typeof formData.pickup>) => update({ pickup: { ...formData.pickup, ...p } });
  const setDelivery = (d: Partial<typeof formData.delivery>) => update({ delivery: { ...formData.delivery, ...d } });

  return (
    <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Pickup & Delivery</h2>
        <p className="text-slate-500 text-sm">Where is the load starting and ending?</p>
      </div>

      <div className="space-y-6">
        {/* Pickup */}
        <div className="p-4 border border-emerald-200 rounded-xl bg-emerald-50/30 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-xs font-bold text-white">A</div>
            <h3 className="font-semibold text-slate-800">Pickup Location</h3>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Pickup Address</label>
            <Input value={formData.pickup.address} onChange={(e) => setPickup({ address: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">City</label>
              <Input value={formData.pickup.city} onChange={(e) => setPickup({ city: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">State</label>
                <Select value={formData.pickup.state} onValueChange={(v) => setPickup({ state: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["TX","CA","AZ","NM","NV","OR","OH","IL"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Zip</label>
                <Input value={formData.pickup.zip} onChange={(e) => setPickup({ zip: e.target.value })} />
              </div>
            </div>
          </div>
        </div>

        {/* Delivery */}
        <div className="p-4 border border-slate-300 rounded-xl bg-slate-900/5 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-full bg-slate-900 flex items-center justify-center text-xs font-bold text-white">B</div>
            <h3 className="font-semibold text-slate-800">Delivery Location</h3>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Delivery Address</label>
            <Input value={formData.delivery.address} onChange={(e) => setDelivery({ address: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">City</label>
              <Input value={formData.delivery.city} onChange={(e) => setDelivery({ city: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">State</label>
                <Select value={formData.delivery.state} onValueChange={(v) => setDelivery({ state: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["TX","CA","AZ","NM","NV","OR","OH","IL"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Zip</label>
                <Input value={formData.delivery.zip} onChange={(e) => setDelivery({ zip: e.target.value })} />
              </div>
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
    (tractor?.axles ?? []).forEach((a, i) => {
      rows.push({ equipType: "Tractor", equipUnit: tractor!.id, axleNum: i + 1, weight: a.weight, spacing: a.spacing });
    });
    (trailer?.axles ?? []).forEach((a, i) => {
      rows.push({ equipType: "Trailer", equipUnit: trailer!.id, axleNum: i + 1, weight: a.weight, spacing: a.spacing });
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
                        disabled={row.spacing === "—"}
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

const MAPS_LIBRARIES: ("places" | "geometry")[] = [];

function RouteMap({ pickup, delivery, onStatesDetected }: {
  pickup: { city: string; state: string };
  delivery: { city: string; state: string };
  onStatesDetected: (states: string[], summary: string) => void;
}) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "",
    libraries: MAPS_LIBRARIES,
  });
  const [result, setResult] = useState<google.maps.DirectionsResult | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [detecting, setDetecting] = useState(false);
  const [routeError, setRouteError] = useState(false);
  const extractionVersion = useRef(0);

  useEffect(() => {
    if (!isLoaded || !pickup.city || !delivery.city) return;
    setRouteError(false);
    setResult(null);
    const svc = new google.maps.DirectionsService();
    svc.route({
      origin: `${pickup.city}, ${pickup.state}`,
      destination: `${delivery.city}, ${delivery.state}`,
      travelMode: google.maps.TravelMode.DRIVING,
      provideRouteAlternatives: true,
    }, (res, status) => {
      if (status === "OK" && res) {
        setResult(res);
        setSelectedIdx(0);
        extractStates(res, 0);
      } else {
        setRouteError(true);
      }
    });
  }, [isLoaded, pickup.city, pickup.state, delivery.city, delivery.state]);

  async function extractStates(res: google.maps.DirectionsResult, idx: number) {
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
      // Deduplicate: keep first occurrence of each state name (preserves travel order)
      const seen = new Set<string>();
      const states = allEntries
        .filter(({ name }) => {
          if (seen.has(name)) return false;
          seen.add(name);
          return true;
        })
        .map(({ name }) => name);
      onStatesDetected(states, route.summary);
    } finally {
      if (myVersion === extractionVersion.current) setDetecting(false);
    }
  }

  function selectRoute(idx: number) {
    setSelectedIdx(idx);
    if (result) extractStates(result, idx);
  }

  if (!isLoaded) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400 text-sm gap-2">
        <div className="w-4 h-4 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
        Loading map…
      </div>
    );
  }

  return (
    <div className="relative h-full">
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%" }}
        zoom={5}
        center={{ lat: 39, lng: -98 }}
        options={{ zoomControl: true, streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
      >
        {result?.routes.map((route, i) => (
          <Polyline
            key={i}
            path={route.overview_path}
            options={{
              strokeColor: i === selectedIdx ? (ROUTE_PALETTE[i] ?? "#2563eb") : "#94a3b8",
              strokeWeight: i === selectedIdx ? 6 : 3,
              strokeOpacity: i === selectedIdx ? 0.9 : 0.4,
              zIndex: i === selectedIdx ? 10 : i,
              clickable: true,
            }}
            onClick={() => selectRoute(i)}
          />
        ))}
      </GoogleMap>

      {/* Route selector badges */}
      {result && result.routes.length > 1 && (
        <div className="absolute top-2 left-2 flex flex-col gap-1.5 z-10">
          {result.routes.map((route, i) => (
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
              Route {i + 1} · via {route.summary} · {route.legs[0]?.duration?.text}
            </button>
          ))}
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

function Step7({ formData, update }: { formData: FormData; update: (p: Partial<FormData>) => void }) {
  const [addOpen, setAddOpen] = useState(false);
  const [addQuery, setAddQuery] = useState("");
  const addRef = useRef<HTMLDivElement>(null);

  const availableStates = ALL_STATE_NAMES.filter(
    (s) => !formData.selectedStates.includes(s) && s.toLowerCase().includes(addQuery.toLowerCase())
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (addRef.current && !addRef.current.contains(e.target as Node)) setAddOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const removeState = (state: string) => {
    const newPermitRequested = { ...formData.permitRequested };
    delete newPermitRequested[state];
    update({
      selectedStates: formData.selectedStates.filter((s) => s !== state),
      permitRequested: newPermitRequested,
    });
  };

  const addState = (state: string) => {
    if (formData.selectedStates.includes(state)) return;
    const abbr = STATE_ABBR[state] ?? state;
    update({
      selectedStates: [...formData.selectedStates, state],
      permitRequested: { ...formData.permitRequested, [state]: true },
      stateRouteInputs: {
        ...formData.stateRouteInputs,
        [state]: formData.stateRouteInputs[state] ?? getDefaultRouteText(abbr, formData.pickup.city, formData.delivery.city),
      },
    });
    setAddQuery("");
    setAddOpen(false);
  };

  const handleStatesDetected = (states: string[], _summary: string) => {
    const newRouteInputs = { ...formData.stateRouteInputs };
    const newPermitRequested = { ...formData.permitRequested };
    states.forEach((s) => {
      const abbr = STATE_ABBR[s] ?? s;
      if (!newRouteInputs[s]) newRouteInputs[s] = getDefaultRouteText(abbr, formData.pickup.city, formData.delivery.city);
      if (newPermitRequested[s] === undefined) newPermitRequested[s] = true;
    });
    update({ selectedStates: states, stateRouteInputs: newRouteInputs, permitRequested: newPermitRequested });
  };

  const setPermitDate = (state: string, val: string) =>
    update({ statePermitDates: { ...formData.statePermitDates, [state]: val } });

  const setRouteInput = (state: string, val: string) =>
    update({ stateRouteInputs: { ...formData.stateRouteInputs, [state]: val } });

  const togglePermitRequested = (state: string, checked: boolean) =>
    update({ permitRequested: { ...formData.permitRequested, [state]: checked } });

  const anyPermitRequested = formData.selectedStates.some((s) => formData.permitRequested[s]);

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">State Information</h2>
        <p className="text-slate-500 text-sm">Pick a route — states are auto-detected in travel order. Check "Get Permit?" for each state you need filed.</p>
      </div>

      {/* Full-width map */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-700">Select Route</h3>
        <div className="border border-slate-200 rounded-xl overflow-hidden" style={{ height: "340px" }}>
          <RouteMap
            pickup={formData.pickup}
            delivery={formData.delivery}
            onStatesDetected={handleStatesDetected}
          />
        </div>
        <p className="text-xs text-slate-400">Click a route badge or a line on the map to switch routes. States update automatically in travel order.</p>
      </div>

      {/* States chips */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-700">Route States (in travel order)</h3>
        <div className="flex flex-wrap gap-2 min-h-[44px] p-2.5 border border-slate-200 rounded-lg bg-slate-50 items-center">
          {formData.selectedStates.map((state) => (
            <span
              key={state}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                formData.permitRequested[state] ? "bg-blue-600 text-white" : "bg-slate-300 text-slate-600"
              }`}
            >
              {STATE_ABBR[state] ?? state}
              <button onClick={() => removeState(state)} className="hover:opacity-70 rounded-full p-0.5 transition-opacity">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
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
                  {availableStates.map((s) => (
                    <button
                      key={s}
                      onClick={() => addState(s)}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 flex items-center justify-between"
                    >
                      {s} <span className="text-xs text-slate-400 font-mono">{STATE_ABBR[s]}</span>
                    </button>
                  ))}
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
                  <TableHead className="font-semibold text-slate-900">Requested Route</TableHead>
                  <TableHead className="font-semibold text-slate-900 w-40">Filing Method</TableHead>
                  <TableHead className="font-semibold text-slate-900">Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {formData.selectedStates.map((state, idx) => {
                  const abbr = STATE_ABBR[state] ?? state;
                  const requested = !!formData.permitRequested[state];
                  const rpaSupported = RPA_STATES.has(abbr);
                  return (
                    <TableRow key={state} className={!requested ? "bg-slate-50/60 opacity-70" : ""}>
                      <TableCell>
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <Checkbox
                            checked={requested}
                            onCheckedChange={(v) => togglePermitRequested(state, !!v)}
                          />
                          <span className={`text-xs font-medium ${requested ? "text-emerald-700" : "text-slate-400"}`}>
                            {requested ? "Yes" : "No"}
                          </span>
                        </label>
                      </TableCell>
                      <TableCell className="text-center text-slate-500 font-medium text-sm">{idx + 1}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-blue-600 text-white shrink-0">{abbr}</Badge>
                          <span className="text-xs text-slate-500 hidden sm:block">{state}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          className="h-8 text-sm w-36"
                          value={formData.statePermitDates[state] ?? ""}
                          onChange={(e) => setPermitDate(state, e.target.value)}
                          disabled={!requested}
                        />
                      </TableCell>
                      <TableCell className="max-w-[240px]">
                        <Input
                          className="h-8 text-sm"
                          value={formData.stateRouteInputs[state] ?? ""}
                          onChange={(e) => setRouteInput(state, e.target.value)}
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
  const requestedStates = formData.selectedStates.filter((s) => formData.permitRequested[s]);
  const notRequestedStates = formData.selectedStates.filter((s) => !formData.permitRequested[s]);

  type CoverageInfo = {
    permit: string; truckMatch: boolean; trailerMatch: boolean;
    status: string; color: string; action: string;
  };

  function getCoverageInfo(state: string): CoverageInfo | null {
    const abbr = STATE_ABBR[state] ?? state;
    if (abbr === "TX") return { permit: "TX-ANN-88421", truckMatch: true, trailerMatch: true, status: "Covered", color: "purple", action: "No new filing" };
    if (abbr === "CA") return { permit: "CA-ANN-44192", truckMatch: true, trailerMatch: false, status: "Trailer Mismatch", color: "orange", action: "Create RPA filing" };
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
                {requestedStates.map((state) => {
                  const abbr = STATE_ABBR[state] ?? state;
                  const info = getCoverageInfo(state);
                  if (!info) {
                    return (
                      <TableRow key={state}>
                        <TableCell><Badge variant="outline" className="font-bold">{abbr}</Badge></TableCell>
                        <TableCell className="text-slate-400 text-sm italic">No annual permit on file</TableCell>
                        <TableCell className="text-slate-400 text-sm">—</TableCell>
                        <TableCell className="text-slate-400 text-sm">—</TableCell>
                        <TableCell><StatusBadge status="No Automation Yet" color="gray" /></TableCell>
                        <TableCell className="text-right text-sm text-slate-500">Manual / Future Automation</TableCell>
                      </TableRow>
                    );
                  }
                  return (
                    <TableRow key={state} className={info.color === "orange" ? "bg-orange-50/30" : ""}>
                      <TableCell><Badge variant="outline" className="font-bold">{abbr}</Badge></TableCell>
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
          {(requestedStates.some((s) => (STATE_ABBR[s] ?? s) === "TX") || requestedStates.some((s) => (STATE_ABBR[s] ?? s) === "CA")) && (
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
  const tractor = allTractors.find((t) => t.id === formData.selectedTractorId);
  const trailer = allTrailers.find((t) => t.id === formData.selectedTrailerId);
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
            <div className="flex justify-between"><span className="text-slate-500">Trip Name:</span><span className="font-medium text-right">{formData.tripName}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Permit Types:</span><span className="font-medium text-right">{formData.permitTypes.join(", ") || "—"}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Pickup:</span><span className="font-medium text-right">{formData.pickup.city}, {formData.pickup.state}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Delivery:</span><span className="font-medium text-right">{formData.delivery.city}, {formData.delivery.state}</span></div>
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
            <div className="flex justify-between"><span className="text-slate-500">Total Axle Wt:</span><span className="font-medium">{totalAxleWt.toLocaleString()} lbs ({formData.axleRows.length} axles)</span></div>
          </div>
        </div>

        {/* Route states */}
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900 border-b pb-2">Route States</h3>
          <div className="space-y-1.5 text-sm">
            {formData.selectedStates.length === 0 ? (
              <p className="text-slate-400 italic">No states on route.</p>
            ) : (
              formData.selectedStates.map((state, idx) => {
                const abbr = STATE_ABBR[state] ?? state;
                const requested = !!formData.permitRequested[state];
                const rpaSupported = RPA_STATES.has(abbr);
                return (
                  <div key={state} className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-slate-400 text-xs w-4">{idx + 1}.</span>
                      <Badge className="bg-blue-600 text-white text-xs">{abbr}</Badge>
                    </div>
                    <span className={`text-xs text-right leading-tight ${requested ? "font-medium text-slate-700" : "text-slate-400 italic"}`}>
                      {requested
                        ? rpaSupported
                          ? "Permit Requested — RPA Supported"
                          : "Permit Requested — Manual Filing"
                        : "No Permit Requested"}
                    </span>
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
            {formData.selectedStates.map((state) => {
              const abbr = STATE_ABBR[state] ?? state;
              const requested = !!formData.permitRequested[state];
              if (!requested) {
                return (
                  <div key={state} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg opacity-60">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="font-bold text-slate-400">{abbr}</Badge>
                      <span className="text-sm text-slate-400">{state}</span>
                    </div>
                    <StatusBadge status="No Permit Requested" color="gray" />
                  </div>
                );
              }
              if (abbr === "TX") {
                return (
                  <div key={state} className="flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="font-bold">TX</Badge>
                      <span className="font-medium text-slate-700">Texas Permit</span>
                    </div>
                    <StatusBadge status="Covered by Annual Permit — No RPA job" color="purple" />
                  </div>
                );
              }
              if (abbr === "CA") {
                return (
                  <div key={state} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="font-bold">CA</Badge>
                      <span className="font-medium text-slate-700">California Permit</span>
                    </div>
                    <StatusBadge status="Trailer Mismatch — Create RPA job" color="orange" />
                  </div>
                );
              }
              return (
                <div key={state} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="font-bold">{abbr}</Badge>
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
