import { useState, useEffect } from "react";
import { useStore, Equipment as EquipmentItem, AxleInfo } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, X, Layers, Pencil } from "lucide-react";
import { PaginationBar } from "@/components/ui/pagination";

const PAGE_SIZE = 20;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function axleSummary(eq: EquipmentItem): string {
  const axles = eq.axles ?? [];
  return `${axles.length} axle${axles.length !== 1 ? "s" : ""}`;
}

const LICENSE_STATES = ["TX", "CA", "AZ", "NM", "NV", "OR", "OH", "IL", "WA", "CO", "UT", "ID", "VA", "IN", "MO", "KS", "OK"];

// ─── Axle Spacing Editor ──────────────────────────────────────────────────────
// Only shows spacing between consecutive axles (no weight input per spec).
// Axle 1 = steer (no preceding spacing); Axle N to Axle N+1 spacing is axles[N].spacing.

function AxleEditor({
  axles,
  onChange,
}: {
  axles: AxleInfo[];
  onChange: (rows: AxleInfo[]) => void;
}) {
  function add() {
    onChange([...axles, { weight: "", spacing: "" }]);
  }
  function remove(i: number) {
    if (i === 0 || axles.length <= 1) return;
    onChange(axles.filter((_, idx) => idx !== i));
  }
  function updateSpacing(i: number, val: string) {
    onChange(axles.map((a, idx) => (idx === i ? { ...a, spacing: val } : a)));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
          Axle Spacing — {axles.length} axle{axles.length !== 1 ? "s" : ""}
        </label>
        <Button size="sm" variant="outline" type="button" onClick={add} className="h-7 text-xs gap-1">
          <Plus className="w-3 h-3" /> Add Axle
        </Button>
      </div>

      {axles.length === 0 && (
        <p className="text-xs text-slate-400 italic">No axles configured. Click Add Axle to begin.</p>
      )}

      {axles.length > 0 && (
        <div className="space-y-2">
          {axles.map((axle, i) => {
            const isFirst = i === 0;
            return (
              <div key={i} className={`flex items-center gap-2 p-2 rounded-lg ${isFirst ? "bg-slate-100" : "bg-slate-50"}`}>
                <span className="text-xs text-slate-600 shrink-0 w-44">
                  Axle {i} → Axle {i + 1} spacing
                </span>
                <Input
                  value={isFirst ? "0' 0\"" : axle.spacing}
                  onChange={(e) => { if (!isFirst) updateSpacing(i, e.target.value); }}
                  placeholder="e.g. 4' 6&quot;"
                  className={`h-8 text-xs flex-1 ${isFirst ? "text-slate-400" : ""}`}
                  disabled={isFirst}
                />
                {isFirst ? (
                  <div className="w-6 h-6 shrink-0" />
                ) : (
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="p-1 text-slate-300 hover:text-red-500 transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Add Tractor Modal ────────────────────────────────────────────────────────

function AddTractorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addTractor = useStore((s) => s.addTractor);
  const [unit, setUnit] = useState("");
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [plate, setPlate] = useState("");
  const [licenseState, setLicenseState] = useState("TX");
  const [vin, setVin] = useState("");
  const [mpg, setMpg] = useState("6.5");
  const [status, setStatus] = useState("Active");
  const [axles, setAxles] = useState<AxleInfo[]>([{ weight: "", spacing: "0' 0\"" }]);
  const [error, setError] = useState("");

  function reset() {
    setUnit(""); setYear(""); setMake(""); setPlate(""); setLicenseState("TX");
    setVin(""); setMpg("6.5"); setStatus("Active");
    setAxles([{ weight: "", spacing: "0' 0\"" }]); setError("");
  }

  function save() {
    if (!unit.trim()) { setError("Unit Number is required."); return; }
    if (!make.trim()) { setError("Make & Model is required."); return; }
    const exists = useStore.getState().tractors.find((t) => t.id === unit.trim());
    if (exists) { setError(`Unit ID "${unit.trim()}" already exists.`); return; }

    const newT: EquipmentItem = {
      id: unit.trim(),
      year,
      make: [year, make].filter(Boolean).join(" "),
      plate: `${licenseState} plate ${plate}`,
      licenseState,
      vin,
      mpg,
      status,
      companyId: useStore.getState().selectedCompanyId,
      axles: axles.map((a, i): AxleInfo => ({ weight: a.weight || "0", spacing: i === 0 ? "0' 0\"" : (a.spacing || "0") })),
    };
    addTractor(newT);
    reset();
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={() => { reset(); onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-primary" /> Add New Tractor
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}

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
                  {LICENSE_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-medium text-slate-700">VIN</label>
              <Input value={vin} onChange={(e) => setVin(e.target.value)} placeholder="1XPXD49X1ND..." className="font-mono text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Average MPG</label>
              <Input value={mpg} onChange={(e) => setMpg(e.target.value)} placeholder="6.5" type="number" step="0.1" />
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

          <div className="border-t border-slate-100 pt-3">
            <AxleEditor axles={axles} onChange={setAxles} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={save} className="gap-2"><Plus className="w-4 h-4" /> Save Tractor</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Tractor Modal ───────────────────────────────────────────────────────

function EditTractorModal({ equip, open, onClose }: { equip: EquipmentItem | null; open: boolean; onClose: () => void }) {
  const updateTractor = useStore((s) => s.updateTractor);
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [plate, setPlate] = useState("");
  const [licenseState, setLicenseState] = useState("TX");
  const [vin, setVin] = useState("");
  const [mpg, setMpg] = useState("6.5");
  const [status, setStatus] = useState("Active");
  const [axles, setAxles] = useState<AxleInfo[]>([{ weight: "", spacing: "0' 0\"" }]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (equip) {
      setYear(equip.year ?? "");
      const makeOnly = equip.year ? equip.make.replace(`${equip.year} `, "") : equip.make;
      setMake(makeOnly);
      const plateNum = equip.plate.replace(/^\w+ plate /, "");
      setPlate(plateNum);
      setLicenseState(equip.licenseState ?? "TX");
      setVin(equip.vin ?? "");
      setMpg(equip.mpg ?? "6.5");
      setStatus(equip.status);
      setAxles(equip.axles && equip.axles.length > 0 ? equip.axles : [{ weight: "", spacing: "0' 0\"" }]);
      setError("");
    }
  }, [equip]);

  function save() {
    if (!make.trim()) { setError("Make & Model is required."); return; }
    const updated: EquipmentItem = {
      ...equip!,
      year,
      make: [year, make].filter(Boolean).join(" "),
      plate: `${licenseState} plate ${plate}`,
      licenseState,
      vin,
      mpg,
      status,
      axles: axles.map((a, i): AxleInfo => ({ weight: a.weight || "0", spacing: i === 0 ? "0' 0\"" : (a.spacing || "0") })),
    };
    updateTractor(updated);
    onClose();
  }

  if (!equip) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="w-4 h-4 text-primary" /> Edit Tractor — {equip.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Unit ID</label>
              <Input value={equip.id} disabled className="bg-slate-50 font-mono text-sm" />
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
                  {LICENSE_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-medium text-slate-700">VIN</label>
              <Input value={vin} onChange={(e) => setVin(e.target.value)} placeholder="1XPXD49X1ND..." className="font-mono text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Average MPG</label>
              <Input value={mpg} onChange={(e) => setMpg(e.target.value)} placeholder="6.5" type="number" step="0.1" />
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

          <div className="border-t border-slate-100 pt-3">
            <AxleEditor axles={axles} onChange={setAxles} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} className="gap-2"><Pencil className="w-4 h-4" /> Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Trailer Modal ────────────────────────────────────────────────────────

function AddTrailerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addTrailer = useStore((s) => s.addTrailer);
  const [unit, setUnit] = useState("");
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [plate, setPlate] = useState("");
  const [licenseState, setLicenseState] = useState("TX");
  const [vin, setVin] = useState("");
  const [length, setLength] = useState("");
  const [type, setType] = useState("Flatbed");
  const [status, setStatus] = useState("Active");
  const [axles, setAxles] = useState<AxleInfo[]>([{ weight: "", spacing: "0' 0\"" }]);
  const [error, setError] = useState("");

  function reset() {
    setUnit(""); setYear(""); setMake(""); setPlate(""); setLicenseState("TX");
    setVin(""); setLength(""); setType("Flatbed"); setStatus("Active");
    setAxles([{ weight: "", spacing: "0' 0\"" }]); setError("");
  }

  function save() {
    if (!unit.trim()) { setError("Unit Number is required."); return; }
    if (!make.trim()) { setError("Make & Model is required."); return; }
    const exists = useStore.getState().trailers.find((t) => t.id === unit.trim());
    if (exists) { setError(`Unit ID "${unit.trim()}" already exists.`); return; }

    const newT: EquipmentItem = {
      id: unit.trim(),
      year,
      make: [year, make].filter(Boolean).join(" "),
      length: length ? `${length}ft` : undefined,
      plate: `${licenseState} plate ${plate}`,
      licenseState,
      vin,
      type,
      status,
      companyId: useStore.getState().selectedCompanyId,
      axles: axles.map((a, i): AxleInfo => ({ weight: a.weight || "0", spacing: i === 0 ? "0' 0\"" : (a.spacing || "0") })),
    };
    addTrailer(newT);
    reset();
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={() => { reset(); onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-primary" /> Add New Trailer
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}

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
                  {["RGN", "Lowboy", "Lowboy/RGN", "Step Deck", "Flatbed", "Extendable", "Other"].map((t) => (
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
                  {LICENSE_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-medium text-slate-700">Trailer VIN</label>
              <Input value={vin} onChange={(e) => setVin(e.target.value)} placeholder="FNT2024RGN..." className="font-mono text-sm" />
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

          <div className="border-t border-slate-100 pt-3">
            <AxleEditor axles={axles} onChange={setAxles} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={save} className="gap-2"><Plus className="w-4 h-4" /> Save Trailer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Trailer Modal ───────────────────────────────────────────────────────

function EditTrailerModal({ equip, open, onClose }: { equip: EquipmentItem | null; open: boolean; onClose: () => void }) {
  const updateTrailer = useStore((s) => s.updateTrailer);
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [plate, setPlate] = useState("");
  const [licenseState, setLicenseState] = useState("TX");
  const [vin, setVin] = useState("");
  const [length, setLength] = useState("");
  const [type, setType] = useState("Flatbed");
  const [status, setStatus] = useState("Active");
  const [axles, setAxles] = useState<AxleInfo[]>([{ weight: "", spacing: "0' 0\"" }]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (equip) {
      setYear(equip.year ?? "");
      const makeOnly = equip.year ? equip.make.replace(`${equip.year} `, "") : equip.make;
      setMake(makeOnly);
      const plateNum = equip.plate.replace(/^\w+ plate /, "");
      setPlate(plateNum);
      setLicenseState(equip.licenseState ?? "TX");
      setVin(equip.vin ?? equip.serialNumber ?? "");
      setLength(equip.length ? equip.length.replace("ft", "") : "");
      setType(equip.type ?? "Flatbed");
      setStatus(equip.status);
      setAxles(equip.axles && equip.axles.length > 0 ? equip.axles : [{ weight: "", spacing: "0' 0\"" }]);
      setError("");
    }
  }, [equip]);

  function save() {
    if (!make.trim()) { setError("Make & Model is required."); return; }
    const updated: EquipmentItem = {
      ...equip!,
      year,
      make: [year, make].filter(Boolean).join(" "),
      length: length ? `${length}ft` : undefined,
      plate: `${licenseState} plate ${plate}`,
      licenseState,
      vin,
      type,
      status,
      axles: axles.map((a, i): AxleInfo => ({ weight: a.weight || "0", spacing: i === 0 ? "0' 0\"" : (a.spacing || "0") })),
    };
    updateTrailer(updated);
    onClose();
  }

  if (!equip) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="w-4 h-4 text-primary" /> Edit Trailer — {equip.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Unit ID</label>
              <Input value={equip.id} disabled className="bg-slate-50 font-mono text-sm" />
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
                  {["RGN", "Lowboy", "Lowboy/RGN", "Step Deck", "Flatbed", "Extendable", "Other"].map((t) => (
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
                  {LICENSE_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-medium text-slate-700">Trailer VIN</label>
              <Input value={vin} onChange={(e) => setVin(e.target.value)} placeholder="FNT2024RGN..." className="font-mono text-sm" />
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

          <div className="border-t border-slate-100 pt-3">
            <AxleEditor axles={axles} onChange={setAxles} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} className="gap-2"><Pencil className="w-4 h-4" /> Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Axle Detail Modal ────────────────────────────────────────────────────────

function AxleDetailModal({ eq, open, onClose }: { eq: EquipmentItem | null; open: boolean; onClose: () => void }) {
  if (!eq) return null;
  const axles = eq.axles ?? [];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Axle Configuration — {eq.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="text-sm text-slate-600">{eq.make} · {eq.plate}</div>
          {axles.length === 0 ? (
            <p className="text-slate-400 text-sm italic">No axle data configured.</p>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                <span className="text-xs font-medium text-slate-700 w-16">Axle 1</span>
                <span className="text-xs text-slate-500">Steer axle (no spacing)</span>
              </div>
              {axles.slice(1).map((a, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                  <span className="text-xs font-medium text-slate-700 w-16">Axle {i + 1} → {i + 2}</span>
                  <span className="text-xs text-slate-600 font-mono">{a.spacing || "—"}</span>
                </div>
              ))}
              <div className="pt-1 text-xs text-slate-500 font-medium">
                Total: {axles.length} axle{axles.length !== 1 ? "s" : ""}
                {eq.mpg && <span className="ml-3">Avg MPG: {eq.mpg}</span>}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Equipment() {
  const allTractors = useStore((state) => state.tractors);
  const allTrailers = useStore((state) => state.trailers);
  const selectedCompanyId = useStore((state) => state.selectedCompanyId);
  const companies = useStore((state) => state.companies);
  const tractors = allTractors.filter((t) => t.companyId === selectedCompanyId);
  const trailers = allTrailers.filter((t) => t.companyId === selectedCompanyId);

  function CompanyCell({ companyId }: { companyId: string }) {
    const co = companies.find((c) => c.id === companyId);
    if (!co) return <span className="text-slate-400 text-xs">—</span>;
    return (
      <div className="flex items-center gap-1.5">
        <span className="w-5 h-5 rounded bg-primary/15 border border-primary/30 flex items-center justify-center text-primary text-[9px] font-bold shrink-0">
          {co.initials}
        </span>
        <span className="text-xs font-medium text-slate-600 leading-tight hidden xl:block">{co.name}</span>
        <span className="text-xs font-medium text-slate-600 xl:hidden">{co.initials}</span>
      </div>
    );
  }

  const [tractorPage, setTractorPage] = useState(1);
  const [trailerPage, setTrailerPage] = useState(1);
  const pagedTractors = tractors.slice((tractorPage - 1) * PAGE_SIZE, tractorPage * PAGE_SIZE);
  const pagedTrailers = trailers.slice((trailerPage - 1) * PAGE_SIZE, trailerPage * PAGE_SIZE);
  const [showAddTractor, setShowAddTractor] = useState(false);
  const [showAddTrailer, setShowAddTrailer] = useState(false);
  const [detailEquip, setDetailEquip] = useState<EquipmentItem | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editTractor, setEditTractor] = useState<EquipmentItem | null>(null);
  const [editTrailer, setEditTrailer] = useState<EquipmentItem | null>(null);

  function openDetail(eq: EquipmentItem) {
    setDetailEquip(eq);
    setDetailOpen(true);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Equipment Fleet</h1>
        <p className="text-slate-500">Manage tractors and trailers used for permit filings.</p>
      </div>

      <Tabs defaultValue="tractors" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="tractors" className="w-36">Tractors</TabsTrigger>
          <TabsTrigger value="trailers" className="w-36">Trailers</TabsTrigger>
        </TabsList>

        {/* ── Tractors tab ── */}
        <TabsContent value="tractors">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">Tractors</h2>
              <p className="text-sm text-slate-500">{tractors.filter((t) => t.status === "Active").length} active · {tractors.length} total</p>
            </div>
            <Button className="gap-2" onClick={() => setShowAddTractor(true)}>
              <Plus className="w-4 h-4" /> Add Tractor
            </Button>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="font-semibold text-slate-900">Unit ID</TableHead>
                    <TableHead className="font-semibold text-slate-900">Company</TableHead>
                    <TableHead className="font-semibold text-slate-900">Make & Model</TableHead>
                    <TableHead className="font-semibold text-slate-900 hidden sm:table-cell">License Plate</TableHead>
                    <TableHead className="font-semibold text-slate-900 hidden md:table-cell">VIN</TableHead>
                    <TableHead className="font-semibold text-slate-900 hidden lg:table-cell">MPG</TableHead>
                    <TableHead className="font-semibold text-slate-900">Axles</TableHead>
                    <TableHead className="font-semibold text-slate-900">Status</TableHead>
                    <TableHead className="text-right font-semibold text-slate-900">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagedTractors.map((tractor) => (
                    <TableRow key={tractor.id} className="hover:bg-slate-50/50">
                      <TableCell className="font-semibold text-slate-900">{tractor.id}</TableCell>
                      <TableCell><CompanyCell companyId={tractor.companyId} /></TableCell>
                      <TableCell className="font-medium text-slate-700">{tractor.make}</TableCell>
                      <TableCell className="text-slate-600 hidden sm:table-cell">{tractor.plate}</TableCell>
                      <TableCell className="text-slate-500 font-mono text-xs hidden md:table-cell">{tractor.vin ?? "—"}</TableCell>
                      <TableCell className="text-slate-600 text-sm hidden lg:table-cell">{tractor.mpg ? `${tractor.mpg} mpg` : "—"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-sm text-slate-600">{axleSummary(tractor)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={tractor.status}
                          color={tractor.status === "Active" ? "green" : tractor.status === "Maintenance" ? "orange" : "red"}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost" size="sm"
                            className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 text-xs h-7 px-2"
                            onClick={() => openDetail(tractor)}
                          >
                            View Axles
                          </Button>
                          <Button
                            variant="ghost" size="sm"
                            className="text-primary hover:text-primary/80 hover:bg-primary/10 text-xs h-7 px-2 gap-1"
                            onClick={() => setEditTractor(tractor)}
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <PaginationBar page={tractorPage} pageSize={PAGE_SIZE} total={tractors.length} onPageChange={setTractorPage} />
          </Card>
        </TabsContent>

        {/* ── Trailers tab ── */}
        <TabsContent value="trailers">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">Trailers</h2>
              <p className="text-sm text-slate-500">{trailers.filter((t) => t.status === "Active").length} active · {trailers.length} total</p>
            </div>
            <Button className="gap-2" onClick={() => setShowAddTrailer(true)}>
              <Plus className="w-4 h-4" /> Add Trailer
            </Button>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="font-semibold text-slate-900">Unit ID</TableHead>
                    <TableHead className="font-semibold text-slate-900">Company</TableHead>
                    <TableHead className="font-semibold text-slate-900">Type</TableHead>
                    <TableHead className="font-semibold text-slate-900">Make & Model</TableHead>
                    <TableHead className="font-semibold text-slate-900 hidden sm:table-cell">Length</TableHead>
                    <TableHead className="font-semibold text-slate-900 hidden md:table-cell">Trailer VIN</TableHead>
                    <TableHead className="font-semibold text-slate-900">Axles</TableHead>
                    <TableHead className="font-semibold text-slate-900">Status</TableHead>
                    <TableHead className="text-right font-semibold text-slate-900">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagedTrailers.map((trailer) => (
                    <TableRow key={trailer.id} className="hover:bg-slate-50/50">
                      <TableCell className="font-semibold text-slate-900">{trailer.id}</TableCell>
                      <TableCell><CompanyCell companyId={trailer.companyId} /></TableCell>
                      <TableCell>
                        {trailer.type && (
                          <Badge variant="outline" className="text-xs font-normal">{trailer.type}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-medium text-slate-700">{trailer.make}</TableCell>
                      <TableCell className="text-slate-600 hidden sm:table-cell">{trailer.length ?? "—"}</TableCell>
                      <TableCell className="text-slate-500 font-mono text-xs hidden md:table-cell">{trailer.vin ?? "—"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-sm text-slate-600">{axleSummary(trailer)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={trailer.status}
                          color={trailer.status === "Active" ? "green" : trailer.status === "Maintenance" ? "orange" : "red"}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost" size="sm"
                            className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 text-xs h-7 px-2"
                            onClick={() => openDetail(trailer)}
                          >
                            View Axles
                          </Button>
                          <Button
                            variant="ghost" size="sm"
                            className="text-primary hover:text-primary/80 hover:bg-primary/10 text-xs h-7 px-2 gap-1"
                            onClick={() => setEditTrailer(trailer)}
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <PaginationBar page={trailerPage} pageSize={PAGE_SIZE} total={trailers.length} onPageChange={setTrailerPage} />
          </Card>
        </TabsContent>
      </Tabs>

      <AddTractorModal open={showAddTractor} onClose={() => setShowAddTractor(false)} />
      <AddTrailerModal open={showAddTrailer} onClose={() => setShowAddTrailer(false)} />
      <AxleDetailModal eq={detailEquip} open={detailOpen} onClose={() => setDetailOpen(false)} />
      <EditTractorModal equip={editTractor} open={!!editTractor} onClose={() => setEditTractor(null)} />
      <EditTrailerModal equip={editTrailer} open={!!editTrailer} onClose={() => setEditTrailer(null)} />
    </div>
  );
}
