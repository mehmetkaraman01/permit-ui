import { useStore } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Route, MapPin, AlertTriangle, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AiRoute() {
  const routes = useStore((state) => state.aiRoutes);

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">AI Route Analysis</h1>
          <p className="text-slate-500">LLM-extracted routing restrictions from permit PDFs.</p>
        </div>
        <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
          <Route className="w-4 h-4" />
          Run Batch Analysis
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="font-semibold text-slate-900">Trip #</TableHead>
                    <TableHead className="font-semibold text-slate-900">Route Overview</TableHead>
                    <TableHead className="font-semibold text-slate-900">AI Confidence</TableHead>
                    <TableHead className="font-semibold text-slate-900">Extraction Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {routes.map((route) => (
                    <TableRow key={route.tripId} className={`hover:bg-slate-50/50 cursor-pointer ${route.tripId === 'TRIP-1001' ? 'bg-indigo-50/50 border-l-2 border-indigo-500' : ''}`}>
                      <TableCell className="font-semibold text-slate-900">{route.tripId}</TableCell>
                      <TableCell className="font-medium text-slate-700">{route.route}</TableCell>
                      <TableCell>
                        {route.confidence !== "—" ? (
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${parseInt(route.confidence) > 90 ? 'bg-emerald-500' : parseInt(route.confidence) > 80 ? 'bg-indigo-500' : 'bg-orange-500'}`} 
                                style={{ width: route.confidence }}
                              ></div>
                            </div>
                            <span className="text-xs font-mono font-medium text-slate-600">{route.confidence}</span>
                          </div>
                        ) : <span className="text-slate-400">—</span>}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={route.status} color={route.color} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card className="border-indigo-200 shadow-sm">
            <CardHeader className="bg-indigo-50/50 border-b border-indigo-100 py-4">
              <CardTitle className="text-base flex items-center gap-2 text-indigo-950">
                <Lightbulb className="w-5 h-5 text-indigo-600" />
                Extracted Restrictions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="font-semibold text-slate-900">TRIP-1001</span>
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 font-semibold">Review Required</Badge>
              </div>
              <ul className="space-y-3">
                {[
                  "Daylight travel only",
                  "No travel on state holidays",
                  "Escort required when width exceeds 12ft",
                  "Verify bridge clearance before departure",
                  "Carry printed permit in vehicle"
                ].map((restriction, idx) => (
                  <li key={idx} className="flex gap-2 text-sm text-slate-700 items-start bg-slate-50 p-2 rounded border border-slate-100">
                    <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    {restriction}
                  </li>
                ))}
              </ul>
              <Button className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white">Approve Extraction</Button>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-slate-200">
            <CardHeader className="bg-slate-50 py-3 border-b border-slate-100">
               <CardTitle className="text-sm flex items-center gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-slate-400" />
                Route Map Visualization
              </CardTitle>
            </CardHeader>
            <div className="h-48 bg-slate-100 relative w-full flex items-center justify-center bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+CjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0iI2YxZjVmOSIgLz4KPGNpcmNsZSBjeD0iMTAiIGN5PSIxMCIgcj0iMSIgZmlsbD0iI2QxZDVkYiIgLz4KPC9zdmc+')]">
              <svg className="w-full h-full absolute inset-0 text-indigo-400/50" preserveAspectRatio="none" viewBox="0 0 100 100">
                <path d="M 20,80 Q 40,20 80,20" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
              </svg>
              <div className="absolute left-[20%] top-[80%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-md"></div>
                <span className="text-[10px] font-bold mt-1 bg-white px-1 rounded shadow-sm text-slate-700">TX</span>
              </div>
              <div className="absolute left-[80%] top-[20%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="w-4 h-4 bg-amber-500 rounded-full border-2 border-white shadow-md"></div>
                <span className="text-[10px] font-bold mt-1 bg-white px-1 rounded shadow-sm text-slate-700">CA</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
