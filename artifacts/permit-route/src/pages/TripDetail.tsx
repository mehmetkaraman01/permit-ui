import { useLocation, useParams } from "wouter";
import { useStore } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ArrowLeft, Truck, FileText, Cpu, CheckCircle2, Clock, AlertCircle,
  MapPin, Edit, Download, ChevronRight, Shield, Info, Package, Route,
  XCircle, CalendarDays, Hash, Building2, Weight,
} from "lucide-react";

const RPA_STATES = new Set(["TX", "CA", "FL", "OK", "IL", "WA", "OH"]);

function isDupeState(states: string[], idx: number): boolean {
  return states.filter((s) => s === states[idx]).length > 1;
}
function stateOccurrence(states: string[], idx: number): number {
  return states.slice(0, idx + 1).filter((s) => s === states[idx]).length;
}

const STATE_ADAPTER: Record<string, string> = {
  TX: "TexasPortalAdapter",
  CA: "CaliforniaPortalAdapter",
  FL: "FloridaPortalAdapter",
  OK: "OklahomaPortalAdapter",
  IL: "IllinoisPortalAdapter",
  WA: "WashingtonPortalAdapter",
  OH: "OhioPortalAdapter",
};

export default function TripDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const trips       = useStore((s) => s.trips);
  const permits     = useStore((s) => s.annualPermits);
  const tractors    = useStore((s) => s.tractors);
  const trailers    = useStore((s) => s.trailers);
  const rpaJobs     = useStore((s) => s.rpaJobs);
  const documents   = useStore((s) => s.documents);
  const aiRoutes    = useStore((s) => s.aiRoutes);

  const tripId = params.id || "";
  const trip   = trips.find((t) => t.id === tripId) || trips[0];

  const tractor    = tractors.find((t) => t.id === trip.truck);
  const trailer    = trailers.find((t) => t.id === trip.trailer);
  const tripJobs   = rpaJobs.filter((j) => j.tripId === trip.id);
  const tripDocs   = documents.filter((d) => d.companyId === trip.companyId).slice(0, 6);
  const aiRoute    = aiRoutes.find((r) => r.tripId === trip.id);
  const coPermits  = permits.filter((p) => p.companyId === trip.companyId);

  type CoverageType = "covered" | "mismatch" | "rpa" | "manual";
  type CoverageResult = { type: CoverageType; permit: typeof permits[0] | null };

  function getCoverage(state: string): CoverageResult {
    const sp = coPermits.filter((p) => p.state === state);
    if (sp.length === 0) {
      return { type: RPA_STATES.has(state) ? "rpa" : "manual", permit: null };
    }
    const exact = sp.find((p) => p.truck === trip.truck && p.trailer === trip.trailer && p.status !== "Expired");
    if (exact) return { type: "covered", permit: exact };
    const truckMatch = sp.find((p) => p.truck === trip.truck && p.status !== "Expired");
    if (truckMatch) return { type: "mismatch", permit: truckMatch };
    const anyActive = sp.find((p) => p.status !== "Expired");
    if (anyActive) return { type: RPA_STATES.has(state) ? "rpa" : "mismatch", permit: anyActive };
    return { type: RPA_STATES.has(state) ? "rpa" : "manual", permit: null };
  }

  function coverageBadge(type: CoverageType) {
    if (type === "covered")  return <StatusBadge status="Covered" color="purple" />;
    if (type === "mismatch") return <StatusBadge status="Trailer Mismatch" color="orange" />;
    if (type === "rpa")      return <StatusBadge status="RPA Job Created" color="blue" />;
    return <StatusBadge status="Manual Filing" color="gray" />;
  }

  function filingMethod(type: CoverageType, state: string) {
    if (type === "covered")  return <span className="flex items-center gap-1.5 font-medium text-slate-700"><FileText className="w-3.5 h-3.5 text-purple-500" /> Annual Permit</span>;
    if (type === "rpa")      return <span className="flex items-center gap-1.5 font-medium text-slate-700"><Cpu className="w-3.5 h-3.5 text-blue-500" /> {STATE_ADAPTER[state] ?? "RPA Bot"}</span>;
    if (type === "mismatch") return <span className="flex items-center gap-1.5 font-medium text-slate-700"><Cpu className="w-3.5 h-3.5 text-orange-500" /> RPA (new filing)</span>;
    return <span className="flex items-center gap-1.5 text-slate-500"><FileText className="w-3.5 h-3.5" /> Manual</span>;
  }

  const timelineEvents = [
    { title: "Trip created", time: trip.lastUpdated, user: "Dispatcher", auto: false },
    { title: "Coverage check completed", time: trip.lastUpdated, auto: true },
    ...trip.stateStatuses.map((ss) => ({
      title: `${ss.state} — ${ss.status}`,
      time: trip.lastUpdated,
      auto: true,
      color: ss.color,
    })),
    ...(tripJobs.length > 0 ? [{ title: `${tripJobs.length} RPA job(s) dispatched`, time: trip.lastUpdated, auto: true }] : []),
  ];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
        <button onClick={() => setLocation("/trips")} className="hover:text-slate-900 flex items-center gap-1 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Trips
        </button>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{trip.id}</h1>
            <StatusBadge status={trip.status} color={getColor(trip.status)} />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 font-medium">
            <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-400" /> {trip.route}</div>
            <div className="w-1 h-1 rounded-full bg-slate-300" />
            <div className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-slate-400" /> {trip.truck} + {trip.trailer}</div>
            <div className="w-1 h-1 rounded-full bg-slate-300" />
            <div className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" /> Starts {trip.startDate}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2"><Edit className="w-4 h-4" /> Edit Trip</Button>
          <Button className="gap-2"><Download className="w-4 h-4" /> Download PDFs</Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-slate-100/80 p-1 w-full justify-start overflow-x-auto flex-nowrap mb-6 h-auto">
          <TabsTrigger value="overview"  className="py-2.5">Overview</TabsTrigger>
          <TabsTrigger value="coverage"  className="py-2.5">Permit Coverage</TabsTrigger>
          <TabsTrigger value="filings"   className="py-2.5">State Filings</TabsTrigger>
          <TabsTrigger value="equipment" className="py-2.5">Equipment</TabsTrigger>
          <TabsTrigger value="load"      className="py-2.5">Load & Axles</TabsTrigger>
          <TabsTrigger value="documents" className="py-2.5">Documents</TabsTrigger>
          <TabsTrigger value="timeline"  className="py-2.5">Timeline</TabsTrigger>
          <TabsTrigger value="route"     className="py-2.5">AI Route</TabsTrigger>
        </TabsList>

        {/* ── Overview ── */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="md:col-span-2">
              <CardHeader className="pb-3 border-b border-slate-100">
                <CardTitle className="text-base flex items-center gap-2"><Route className="w-4 h-4 text-slate-400" /> Trip Summary</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
                <div className="flex justify-between col-span-2 border-b border-slate-50 pb-2">
                  <span className="text-slate-500">Trip ID</span>
                  <span className="font-semibold text-slate-900">{trip.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Route</span>
                  <span className="font-medium text-slate-800 text-right max-w-[200px]">{trip.route}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Start Date</span>
                  <span className="font-medium">{trip.startDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tractor</span>
                  <span className="font-medium">{trip.truck}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Last Updated</span>
                  <span className="font-medium">{trip.lastUpdated}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Trailer</span>
                  <span className="font-medium">{trip.trailer}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Overall Status</span>
                  <StatusBadge status={trip.status} color={getColor(trip.status)} />
                </div>
                <div className="flex justify-between col-span-2 pt-2">
                  <span className="text-slate-500">States on Route</span>
                  <div className="flex flex-wrap gap-1 justify-end">
                    {trip.states.map((s, i) => {
                      const dupe = isDupeState(trip.states, i);
                      const occ  = stateOccurrence(trip.states, i);
                      return (
                        <span key={i} className={`inline-flex items-center gap-1 ${dupe ? "ring-2 ring-amber-400 ring-offset-1 rounded-full" : ""}`}>
                          <Badge className="bg-blue-600 text-white text-xs">{s}</Badge>
                          {dupe && <span className="text-[10px] text-amber-700 font-bold">×{occ}</span>}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardContent className="p-4 space-y-2">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">State Filing Summary</p>
                  {trip.stateStatuses.map((ss, i) => {
                    const dupe = trip.stateStatuses.filter((x) => x.state === ss.state).length > 1;
                    const occ  = trip.stateStatuses.slice(0, i + 1).filter((x) => x.state === ss.state).length;
                    return (
                      <div key={i} className="flex items-center justify-between text-sm gap-2">
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="font-bold text-xs">{ss.state}</Badge>
                          {dupe && <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 border border-amber-200 px-1 rounded">×{occ}</span>}
                        </div>
                        <StatusBadge status={ss.status} color={ss.color} />
                      </div>
                    );
                  })}
                  {trip.stateStatuses.length === 0 && (
                    <p className="text-xs text-slate-400 italic">No state statuses recorded.</p>
                  )}
                </CardContent>
              </Card>
              {tripJobs.length > 0 && (
                <Card className="border-blue-200 bg-blue-50/50">
                  <CardContent className="p-4">
                    <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5" /> RPA Jobs ({tripJobs.length})
                    </p>
                    {tripJobs.map((j) => (
                      <div key={j.id} className="flex items-center justify-between text-xs text-blue-800 py-1 border-b border-blue-100 last:border-0">
                        <span className="font-medium">{j.id}</span>
                        <Badge variant="outline" className="text-xs border-blue-300 text-blue-700">{j.state}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ── Permit Coverage ── */}
        <TabsContent value="coverage" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-1">Permit Coverage Check</h2>
            <p className="text-sm text-slate-500">Annual permit match results for all {trip.states.length} states on this route.</p>
          </div>

          {trip.states.length === 0 ? (
            <Card><CardContent className="p-10 text-center text-slate-400">No states on route.</CardContent></Card>
          ) : (
            <>
              <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-sm">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead className="font-semibold text-slate-900 w-20">State</TableHead>
                      <TableHead className="font-semibold text-slate-900">Annual Permit</TableHead>
                      <TableHead className="font-semibold text-slate-900">Truck Match</TableHead>
                      <TableHead className="font-semibold text-slate-900">Trailer Match</TableHead>
                      <TableHead className="font-semibold text-slate-900">Coverage</TableHead>
                      <TableHead className="font-semibold text-slate-900">Filing Method</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trip.states.map((state, idx) => {
                      const { type, permit } = getCoverage(state);
                      const truckOk   = permit ? permit.truck === trip.truck : false;
                      const trailerOk = permit ? permit.trailer === trip.trailer : false;
                      const dupe = isDupeState(trip.states, idx);
                      const occ  = stateOccurrence(trip.states, idx);
                      return (
                        <TableRow key={idx} className={[type === "mismatch" ? "bg-orange-50/30" : type === "covered" ? "bg-purple-50/20" : "", dupe ? "border-l-4 border-l-amber-400" : ""].join(" ")}>
                          <TableCell>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Badge variant="outline" className="font-bold border-slate-300">{state}</Badge>
                              {dupe && <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50 text-[10px] font-semibold">Pass {occ}</Badge>}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {permit ? (
                              <span className="font-medium text-slate-900">{permit.id}</span>
                            ) : (
                              <span className="text-slate-400 italic">No annual permit on file</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm">
                            {!permit ? <span className="text-slate-400">—</span> : truckOk
                              ? <span className="text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Yes ({trip.truck})</span>
                              : <span className="text-red-500 font-medium flex items-center gap-1 text-xs"><XCircle className="w-3 h-3" /> No (expects {permit.truck})</span>}
                          </TableCell>
                          <TableCell className="text-sm">
                            {!permit ? <span className="text-slate-400">—</span> : trailerOk
                              ? <span className="text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Yes ({trip.trailer})</span>
                              : <span className="text-red-500 font-medium flex items-center gap-1 text-xs"><XCircle className="w-3 h-3" /> No (expects {permit.trailer})</span>}
                          </TableCell>
                          <TableCell>{coverageBadge(type)}</TableCell>
                          <TableCell>{filingMethod(type, state)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Detail cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trip.states.map((state, idx) => {
                  const { type, permit } = getCoverage(state);
                  const dupe = isDupeState(trip.states, idx);
                  const occ  = stateOccurrence(trip.states, idx);
                  const dupeTag = dupe ? (
                    <span className="ml-1 text-[10px] text-amber-700 font-bold bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded">Pass {occ}</span>
                  ) : null;
                  if (type === "covered") return (
                    <Card key={idx} className={`border-purple-200 bg-purple-50 shadow-sm relative overflow-hidden ${dupe ? "ring-2 ring-amber-400" : ""}`}>
                      <div className="absolute top-0 left-0 w-1 h-full bg-purple-500" />
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-purple-900 mb-1 flex items-center gap-2 flex-wrap">
                          <CheckCircle2 className="w-4 h-4" /> {state}{dupeTag} — Covered by Annual Permit
                        </h4>
                        <p className="text-sm text-purple-800 mb-2">
                          Permit {permit!.id} covers {trip.truck} + {trip.trailer}. Dimensions within authorized limits.
                        </p>
                        <Badge variant="outline" className="bg-white border-purple-200 text-purple-700">No new filing required.</Badge>
                      </CardContent>
                    </Card>
                  );
                  if (type === "mismatch") return (
                    <Card key={idx} className={`border-orange-200 bg-orange-50 shadow-sm relative overflow-hidden ${dupe ? "ring-2 ring-amber-400" : ""}`}>
                      <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-orange-900 mb-1 flex items-center gap-2 flex-wrap">
                          <AlertCircle className="w-4 h-4" /> {state}{dupeTag} — Equipment Mismatch
                        </h4>
                        <p className="text-sm text-orange-800 mb-2">
                          Permit {permit!.id} expects {permit!.truck} + {permit!.trailer}. This trip uses {trip.truck} + {trip.trailer}.
                        </p>
                        <Badge variant="outline" className="bg-white border-orange-200 text-orange-700">
                          {RPA_STATES.has(state) ? "RPA bot dispatched for new filing." : "Manual filing required."}
                        </Badge>
                      </CardContent>
                    </Card>
                  );
                  if (type === "rpa") return (
                    <Card key={idx} className={`border-blue-200 bg-blue-50 shadow-sm relative overflow-hidden ${dupe ? "ring-2 ring-amber-400" : ""}`}>
                      <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-blue-900 mb-1 flex items-center gap-2 flex-wrap">
                          <Cpu className="w-4 h-4" /> {state}{dupeTag} — RPA Automation
                        </h4>
                        <p className="text-sm text-blue-800 mb-2">
                          {state} portal is covered by RPA. Filing dispatched automatically via {STATE_ADAPTER[state] ?? "RPA Bot"}.
                        </p>
                        {tripJobs.filter((j) => j.state === state).map((j) => (
                          <div key={j.id} className="flex items-center gap-2 bg-white border border-blue-200 rounded-md px-3 py-1.5 mt-1">
                            <Cpu className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span className="text-xs text-blue-700 font-medium">{j.id} — {j.status}</span>
                            <button
                              className="ml-auto text-xs underline text-blue-600 hover:text-blue-800"
                              onClick={() => setLocation(`/rpa-jobs/${j.id}`)}
                            >View</button>
                          </div>
                        ))}
                        {tripJobs.filter((j) => j.state === state).length === 0 && (
                          <Badge variant="outline" className="bg-white border-blue-200 text-blue-700">RPA job will be created on submit.</Badge>
                        )}
                      </CardContent>
                    </Card>
                  );
                  return (
                    <Card key={idx} className={`border-slate-200 bg-slate-50 shadow-sm relative overflow-hidden ${dupe ? "ring-2 ring-amber-400" : ""}`}>
                      <div className="absolute top-0 left-0 w-1 h-full bg-slate-400" />
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-slate-700 mb-1 flex items-center gap-2 flex-wrap">
                          <Info className="w-4 h-4" /> {state}{dupeTag} — Manual Filing
                        </h4>
                        <p className="text-sm text-slate-600 mb-2">No annual permit or RPA automation available for this state. Manual filing required.</p>
                        <Badge variant="outline" className="bg-white text-slate-600 border-slate-300">Contact state portal directly.</Badge>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </TabsContent>

        {/* ── State Filings ── */}
        <TabsContent value="filings" className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">State Filings</h2>
            <p className="text-sm text-slate-500">Filing status for each state on this route.</p>
          </div>
          <Card>
            <Table>
              <TableHeader className="bg-slate-50/80">
                <TableRow>
                  <TableHead className="w-20 font-semibold text-slate-900">State</TableHead>
                  <TableHead className="font-semibold text-slate-900">Filing Required</TableHead>
                  <TableHead className="font-semibold text-slate-900">Method</TableHead>
                  <TableHead className="font-semibold text-slate-900">Current Status</TableHead>
                  <TableHead className="text-right font-semibold text-slate-900">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trip.states.map((state, idx) => {
                  const ss      = trip.stateStatuses.find((s) => s.state === state);
                  const { type, permit } = getCoverage(state);
                  const job     = tripJobs.find((j) => j.state === state);
                  const covered = type === "covered";
                  const dupe = isDupeState(trip.states, idx);
                  const occ  = stateOccurrence(trip.states, idx);
                  return (
                    <TableRow key={idx} className={dupe ? "border-l-4 border-l-amber-400" : ""}>
                      <TableCell>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Badge variant="outline" className="font-bold border-slate-300 bg-slate-50">{state}</Badge>
                          {dupe && <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50 text-[10px] font-semibold">Pass {occ}</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-slate-700">
                        {covered ? "No" : "Yes"}
                      </TableCell>
                      <TableCell>{filingMethod(type, state)}</TableCell>
                      <TableCell>
                        {ss
                          ? <StatusBadge status={ss.status} color={ss.color} />
                          : <StatusBadge status="Not Started" color="gray" />}
                      </TableCell>
                      <TableCell className="text-right">
                        {job ? (
                          <Button variant="link" className="px-0 h-auto font-semibold text-primary" onClick={() => setLocation(`/rpa-jobs/${job.id}`)}>
                            {job.id} <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        ) : permit ? (
                          <span className="text-sm font-medium text-slate-700">{permit.id}</span>
                        ) : (
                          <span className="text-sm text-slate-400">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ── Equipment ── */}
        <TabsContent value="equipment" className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">Equipment</h2>
            <p className="text-sm text-slate-500">Tractor and trailer assigned to this trip.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tractor ? (
              <Card>
                <CardHeader className="pb-3 border-b border-slate-100">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Truck className="w-4 h-4 text-slate-400" /> Tractor — {tractor.id}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-2 text-sm">
                  {[
                    ["Year / Make", `${tractor.year} ${tractor.make}`],
                    ["Plate", tractor.plate],
                    ["License State", tractor.licenseState],
                    ["VIN", tractor.vin],
                    ["Fuel Economy", tractor.mpg ? `${tractor.mpg} mpg` : "—"],
                    ["Status", tractor.status],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between border-b border-slate-50 pb-1.5">
                      <span className="text-slate-500">{label}</span>
                      <span className="font-medium text-slate-800 text-right">{val}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-1">
                    <span className="text-slate-500">Axles</span>
                    <span className="font-medium">{tractor.axles?.length ?? "—"}</span>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card><CardContent className="p-10 text-center text-slate-400">Tractor {trip.truck} not found in equipment list.</CardContent></Card>
            )}

            {trailer ? (
              <Card>
                <CardHeader className="pb-3 border-b border-slate-100">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Package className="w-4 h-4 text-slate-400" /> Trailer — {trailer.id}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-2 text-sm">
                  {[
                    ["Year / Make", `${trailer.year} ${trailer.make}`],
                    ["Type", trailer.type],
                    ["Length", trailer.length],
                    ["Plate", trailer.plate],
                    ["License State", trailer.licenseState],
                    ["VIN", trailer.vin],
                    ["Serial #", trailer.serialNumber],
                    ["Status", trailer.status],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between border-b border-slate-50 pb-1.5">
                      <span className="text-slate-500">{label}</span>
                      <span className="font-medium text-slate-800 text-right">{val ?? "—"}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : (
              <Card><CardContent className="p-10 text-center text-slate-400">Trailer {trip.trailer} not found in equipment list.</CardContent></Card>
            )}
          </div>
        </TabsContent>

        {/* ── Load & Axles ── */}
        <TabsContent value="load" className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">Load & Axles</h2>
            <p className="text-sm text-slate-500">Axle configuration from the assigned tractor.</p>
          </div>
          {tractor?.axles && tractor.axles.length > 0 ? (
            <Card>
              <CardHeader className="pb-3 border-b border-slate-100">
                <CardTitle className="text-base flex items-center gap-2">
                  <Weight className="w-4 h-4 text-slate-400" /> {tractor.id} — {tractor.axles.length} Axles
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead className="font-semibold text-slate-900">#</TableHead>
                      <TableHead className="font-semibold text-slate-900">Weight (lbs)</TableHead>
                      <TableHead className="font-semibold text-slate-900">Spacing to Next</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tractor.axles.map((axle, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium text-slate-500">{i + 1}</TableCell>
                        <TableCell className="font-semibold">{axle.weight}</TableCell>
                        <TableCell className="text-slate-600">{axle.spacing}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm flex justify-between">
                  <span className="text-slate-500">Total Axle Weight</span>
                  <span className="font-semibold text-slate-900">
                    {tractor.axles.reduce((sum, a) => sum + parseInt(a.weight.replace(/,/g, ""), 10), 0).toLocaleString()} lbs
                  </span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card><CardContent className="p-10 text-center text-slate-400">No axle data available for {trip.truck}.</CardContent></Card>
          )}
        </TabsContent>

        {/* ── Documents ── */}
        <TabsContent value="documents" className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">Documents</h2>
            <p className="text-sm text-slate-500">Permits, screenshots, and trip-related files for this company.</p>
          </div>
          <Card>
            <Table>
              <TableHeader className="bg-slate-50/80">
                <TableRow>
                  <TableHead className="font-semibold text-slate-900">File Name</TableHead>
                  <TableHead className="font-semibold text-slate-900">Type</TableHead>
                  <TableHead className="font-semibold text-slate-900">Status</TableHead>
                  <TableHead className="font-semibold text-slate-900">Uploaded</TableHead>
                  <TableHead className="text-right font-semibold text-slate-900">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tripDocs.map((doc) => (
                  <TableRow key={doc.id} className="hover:bg-slate-50/50">
                    <TableCell className="font-medium text-slate-800 text-sm">{doc.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-medium">{doc.docType}</Badge>
                    </TableCell>
                    <TableCell><StatusBadge status={doc.status} color={doc.status === "Active" || doc.status === "Available" ? "green" : "gray"} /></TableCell>
                    <TableCell className="text-sm text-slate-500">{doc.uploadDate}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="gap-1 text-primary">
                        <Download className="w-3.5 h-3.5" /> Download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {tripDocs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-slate-400 py-10">No documents found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ── Timeline ── */}
        <TabsContent value="timeline" className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">Activity Timeline</h2>
            <p className="text-sm text-slate-500">Automated and manual events for this trip.</p>
          </div>
          <Card>
            <CardContent className="pt-6">
              <div className="relative border-l-2 border-slate-200 ml-3 md:ml-6 space-y-8 pb-4">
                {timelineEvents.map((item, idx) => (
                  <div key={idx} className="relative pl-6 md:pl-8">
                    <div className={`absolute w-3.5 h-3.5 rounded-full -left-[8.5px] top-1.5 border-2 ${
                      idx === timelineEvents.length - 1
                        ? "bg-primary border-primary ring-4 ring-primary/20"
                        : "bg-white border-slate-300"
                    }`} />
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 mb-1">
                      <h4 className="font-semibold text-slate-700">{item.title}</h4>
                      <span className="text-xs text-slate-400 font-medium">{item.time}</span>
                    </div>
                    {!item.auto && "user" in item && (
                      <p className="text-sm text-slate-500">by {(item as { user: string }).user}</p>
                    )}
                    {item.auto && (
                      <p className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded w-fit mt-1">System Action</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── AI Route ── */}
        <TabsContent value="route" className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">AI Route Analysis</h2>
            <p className="text-sm text-slate-500">Machine-generated route recommendation and confidence scoring.</p>
          </div>
          {aiRoute ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">AI Confidence</p>
                    <p className="text-4xl font-bold text-slate-900">{aiRoute.confidence}</p>
                  </CardContent>
                </Card>
                <Card className="md:col-span-2">
                  <CardContent className="p-4 flex flex-col justify-center gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">Route</span>
                      <span className="font-semibold text-slate-900">{aiRoute.route}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">Analysis Status</span>
                      <StatusBadge status={aiRoute.status} color={aiRoute.color} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">Trip ID</span>
                      <span className="font-medium text-slate-700">{aiRoute.tripId}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <Card>
                <CardContent className="p-5">
                  <h3 className="font-semibold text-slate-900 mb-3">Route Notes</h3>
                  <div className="space-y-2 text-sm text-slate-600">
                    <p className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                      All states on route have been evaluated for oversize/overweight requirements.
                    </p>
                    <p className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                      RPA-covered states will be automatically filed on submission.
                    </p>
                    {aiRoute.status !== "Published" && aiRoute.status !== "Ready" && (
                      <p className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                        Human review recommended before finalizing permit filings.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-10 text-center space-y-3">
                <Route className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-slate-500 font-medium">No AI route analysis available for this trip yet.</p>
                <Button variant="outline" className="gap-2">
                  <Route className="w-4 h-4" /> Run AI Route Analysis
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function getColor(status: string) {
  if (status.includes("Approved") || status.includes("Completed") || status.includes("Covered")) return "green";
  if (status.includes("Failed"))  return "red";
  if (status.includes("Required") || status.includes("Review") || status.includes("Partial") || status.includes("Mismatch")) return "yellow";
  if (status.includes("Progress") || status.includes("Submitted") || status.includes("Filed")) return "blue";
  return "gray";
}
