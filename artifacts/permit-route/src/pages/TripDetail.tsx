import { useLocation, useParams } from "wouter";
import { useStore } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Map, Truck, FileText, Cpu, CheckCircle2, Clock, AlertCircle, MapPin, Edit, Download, ChevronRight } from "lucide-react";

export default function TripDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const trips = useStore((state) => state.trips);
  
  const tripId = params.id || "TRIP-1001";
  const trip = trips.find(t => t.id === tripId) || trips[0];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
        <button onClick={() => setLocation("/trips")} className="hover:text-slate-900 flex items-center gap-1 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Trips
        </button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{trip.id}</h1>
            <StatusBadge status={trip.status} color={getOverallStatusColor(trip.status)} />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 font-medium">
            <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-400" /> {trip.route}</div>
            <div className="w-1 h-1 rounded-full bg-slate-300"></div>
            <div className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-slate-400" /> {trip.truck} + {trip.trailer}</div>
            <div className="w-1 h-1 rounded-full bg-slate-300"></div>
            <div className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" /> Starts {trip.startDate}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Edit className="w-4 h-4" /> Edit Trip
          </Button>
          <Button className="gap-2">
            <Download className="w-4 h-4" /> Download PDFs
          </Button>
        </div>
      </div>

      <Tabs defaultValue="coverage" className="w-full">
        <TabsList className="bg-slate-100/80 p-1 w-full justify-start overflow-x-auto flex-nowrap mb-6 h-auto">
          <TabsTrigger value="overview" className="py-2.5">Overview</TabsTrigger>
          <TabsTrigger value="coverage" className="py-2.5">Permit Coverage</TabsTrigger>
          <TabsTrigger value="filings" className="py-2.5">State Filings</TabsTrigger>
          <TabsTrigger value="equipment" className="py-2.5">Equipment</TabsTrigger>
          <TabsTrigger value="load" className="py-2.5">Load & Axles</TabsTrigger>
          <TabsTrigger value="documents" className="py-2.5">Documents</TabsTrigger>
          <TabsTrigger value="timeline" className="py-2.5">Timeline</TabsTrigger>
          <TabsTrigger value="route" className="py-2.5">AI Route</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardContent className="p-12 text-center text-slate-500">
              Select other tabs to view detailed information.
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="coverage" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-purple-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
              <CardHeader className="bg-purple-50/50 pb-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-white text-slate-800 font-bold border-slate-300">TX</Badge>
                    <CardTitle className="text-lg text-slate-900">Texas Coverage</CardTitle>
                  </div>
                  <StatusBadge status="Covered" color="purple" />
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-1">
                  <span className="text-sm font-medium text-slate-500">Annual Permit Applied</span>
                  <div className="font-semibold text-lg text-slate-900 flex items-center gap-2">
                    TX-ANN-88421
                    <Button variant="ghost" size="icon" className="h-6 w-6"><FileText className="w-4 h-4 text-slate-400" /></Button>
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Truck Match:</span>
                    <span className="font-semibold text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Yes (T-104)</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Trailer Match:</span>
                    <span className="font-semibold text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Yes (RGN-55)</span>
                  </div>
                </div>
                <div className="pt-2">
                  <span className="text-sm font-medium text-slate-500 block mb-1">System Reason</span>
                  <p className="text-sm text-slate-700 bg-purple-50 p-3 rounded-md border border-purple-100">
                    Active permit exactly covers the requested truck/trailer combination and all dimensions/weights are within authorized limits.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-orange-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
              <CardHeader className="bg-orange-50/50 pb-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-white text-slate-800 font-bold border-slate-300">CA</Badge>
                    <CardTitle className="text-lg text-slate-900">California Coverage</CardTitle>
                  </div>
                  <StatusBadge status="Trailer Mismatch" color="orange" />
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-1">
                  <span className="text-sm font-medium text-slate-500">Annual Permit Evaluated</span>
                  <div className="font-semibold text-lg text-slate-900 flex items-center gap-2">
                    CA-ANN-44192
                    <Button variant="ghost" size="icon" className="h-6 w-6"><FileText className="w-4 h-4 text-slate-400" /></Button>
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Truck Match:</span>
                    <span className="font-semibold text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Yes (T-104)</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600">Trailer Match:</span>
                    <span className="font-semibold text-red-600 flex items-center gap-1"><AlertCircle className="w-4 h-4" /> No (RGN-55)</span>
                  </div>
                </div>
                <div className="pt-2">
                  <span className="text-sm font-medium text-slate-500 block mb-1">System Reason</span>
                  <p className="text-sm text-slate-700 bg-orange-50 p-3 rounded-md border border-orange-100">
                    Annual permit CA-ANN-44192 covers trailer STEP-48, but this trip uses RGN-55. The RPA bot has been automatically dispatched to file a single-trip OS/OW permit with the California state portal on your behalf.
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-md px-3 py-2 mt-1">
                  <Cpu className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-xs text-blue-700 font-medium">RPA Bot dispatched — <button className="underline hover:text-blue-900" onClick={() => {}}>View job RPA-2044</button></span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="filings" className="space-y-6">
          <Card>
            <Table>
              <TableHeader className="bg-slate-50/80">
                <TableRow>
                  <TableHead className="w-20">State</TableHead>
                  <TableHead>Filing Required</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Current Status</TableHead>
                  <TableHead className="text-right">Details / Link</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell><Badge variant="outline" className="font-bold border-slate-300 bg-slate-50">TX</Badge></TableCell>
                  <TableCell className="font-medium text-slate-600">No</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                      <FileText className="w-4 h-4 text-purple-600" /> Annual Permit
                    </span>
                  </TableCell>
                  <TableCell><StatusBadge status="Covered" color="purple" /></TableCell>
                  <TableCell className="text-right font-medium text-slate-700">TX-ANN-88421</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><Badge variant="outline" className="font-bold border-slate-300 bg-slate-50">CA</Badge></TableCell>
                  <TableCell className="font-medium text-slate-900">Yes</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                      <Cpu className="w-4 h-4 text-blue-600" /> RPA Bot
                    </span>
                  </TableCell>
                  <TableCell><StatusBadge status="Waiting Admin Review" color="yellow" /></TableCell>
                  <TableCell className="text-right">
                    <Button variant="link" onClick={() => setLocation("/rpa-jobs/RPA-2044")} className="text-primary px-0 font-semibold h-auto">
                      RPA-2044 <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative border-l-2 border-slate-200 ml-3 md:ml-6 space-y-8 pb-4">
                {[
                  { time: "May 8, 09:45 AM", title: "Trip created", user: "Michael Carter" },
                  { time: "May 8, 09:45 AM", title: "Coverage check completed", auto: true },
                  { time: "May 8, 09:45 AM", title: "TX annual permit exact match found (T-104 + RGN-55)", auto: true },
                  { time: "May 8, 09:45 AM", title: "TX filing skipped", auto: true },
                  { time: "May 8, 09:45 AM", title: "CA annual permit trailer mismatch detected", auto: true },
                  { time: "May 8, 09:45 AM", title: "CA state filing created", auto: true },
                  { time: "May 8, 09:46 AM", title: "CA RPA job queued (RPA-2044)", auto: true },
                  { time: "May 8, 09:48 AM", title: "CA portal login successful", auto: true },
                  { time: "May 8, 09:51 AM", title: "CA form filled", auto: true },
                  { time: "May 8, 09:52 AM", title: "CA waiting for admin review", auto: true, active: true },
                ].map((item, idx) => (
                  <div key={idx} className="relative pl-6 md:pl-8">
                    <div className={`absolute w-3.5 h-3.5 rounded-full -left-[8.5px] top-1.5 border-2 ${
                      item.active ? "bg-primary border-primary ring-4 ring-primary/20" : "bg-white border-slate-300"
                    }`}></div>
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 mb-1">
                      <h4 className={`font-semibold ${item.active ? "text-slate-900" : "text-slate-700"}`}>{item.title}</h4>
                      <span className="text-xs text-slate-500 font-medium">{item.time}</span>
                    </div>
                    {item.user && <p className="text-sm text-slate-500">by {item.user}</p>}
                    {item.auto && <p className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded w-fit mt-1">System Action</p>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="equipment">
          <Card><CardContent className="p-12 text-center text-slate-500">Equipment details placeholder.</CardContent></Card>
        </TabsContent>
        <TabsContent value="load">
          <Card><CardContent className="p-12 text-center text-slate-500">Load and axle details placeholder.</CardContent></Card>
        </TabsContent>
        <TabsContent value="documents">
          <Card><CardContent className="p-12 text-center text-slate-500">Documents list placeholder.</CardContent></Card>
        </TabsContent>
        <TabsContent value="route">
          <Card><CardContent className="p-12 text-center text-slate-500">AI Route analysis placeholder.</CardContent></Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}

function getOverallStatusColor(status: string) {
  if (status.includes("Approved") || status.includes("Completed") || status.includes("Covered")) return "green";
  if (status.includes("Failed")) return "red";
  if (status.includes("Required") || status.includes("Review") || status.includes("Partially")) return "yellow";
  if (status.includes("Progress") || status.includes("Submitted")) return "blue";
  return "gray";
}
