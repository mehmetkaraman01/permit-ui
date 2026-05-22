import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useStore } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, ChevronDown, ChevronRight, Download, Filter, FileText, Cpu } from "lucide-react";
import { PaginationBar } from "@/components/ui/pagination";

const PAGE_SIZE = 20;

export default function Trips() {
  const [, setLocation] = useLocation();
  const trips = useStore((state) => state.trips);
  const selectedCompanyId = useStore((state) => state.selectedCompanyId);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [page, setPage] = useState(1);

  const filteredTrips = trips.filter(trip => {
    if (trip.companyId !== selectedCompanyId) return false;
    const matchesSearch = trip.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          trip.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          trip.truck.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          trip.trailer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || trip.status === statusFilter;
    const matchesState = stateFilter === "all" || trip.states.includes(stateFilter);
    return matchesSearch && matchesStatus && matchesState;
  });

  useEffect(() => { setPage(1); }, [searchTerm, statusFilter, stateFilter]);
  const pagedTrips = filteredTrips.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Trips</h1>
          <p className="text-slate-500">Manage all your permit trips.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2" data-testid="button-export">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button onClick={() => setLocation("/trips/new")} className="gap-2" data-testid="button-new-trip-list">
            <Plus className="w-4 h-4" />
            New Trip
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="px-6 py-4 border-b border-slate-100">
          <div className="flex flex-col lg:flex-row justify-between gap-4">
            <div className="flex-1 flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-64 md:w-80">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                <Input 
                  placeholder="Search trips, trucks, routes..." 
                  className="pl-9 bg-slate-50"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] bg-slate-50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Partially Filed">Partially Filed</SelectItem>
                  <SelectItem value="Filing In Progress">Filing In Progress</SelectItem>
                  <SelectItem value="Submitted to State">Submitted to State</SelectItem>
                  <SelectItem value="New Filing Required">New Filing Required</SelectItem>
                  <SelectItem value="Failed Action Needed">Failed</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Covered">Covered</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={stateFilter} onValueChange={setStateFilter}>
                <SelectTrigger className="w-[140px] bg-slate-50">
                  <SelectValue placeholder="State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  <SelectItem value="TX">Texas</SelectItem>
                  <SelectItem value="CA">California</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="ghost" size="icon" className="text-slate-500">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center text-sm text-slate-500">
              {filteredTrips.length} of {trips.length} trips
            </div>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="w-[30px]"></TableHead>
                <TableHead className="font-semibold">Trip #</TableHead>
                <TableHead className="font-semibold">Route</TableHead>
                <TableHead className="font-semibold">Equipment</TableHead>
                <TableHead className="font-semibold">States</TableHead>
                <TableHead className="font-semibold">Overall Status</TableHead>
                <TableHead className="font-semibold">Start Date</TableHead>
                <TableHead className="text-right font-semibold">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagedTrips.map((trip) => (
                <TripRow key={trip.id} trip={trip} />
              ))}
              {filteredTrips.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <Search className="h-8 w-8 mb-4 text-slate-300" />
                      <p className="text-base font-medium">No trips found</p>
                      <p className="text-sm">Try adjusting your filters or search term.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <PaginationBar page={page} pageSize={PAGE_SIZE} total={filteredTrips.length} onPageChange={setPage} />
      </Card>
    </div>
  );
}

function TripRow({ trip }: { trip: any }) {
  const [, setLocation] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <TableRow className="group cursor-pointer hover:bg-slate-50/50" onClick={() => setIsOpen(!isOpen)}>
        <TableCell className="p-2">
          <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full p-0 pointer-events-none">
            {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </TableCell>
        <TableCell className="font-medium text-slate-900">{trip.id}</TableCell>
        <TableCell>{trip.route}</TableCell>
        <TableCell>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-slate-700">{trip.truck}</span>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-700">{trip.trailer}</span>
          </div>
        </TableCell>
        <TableCell>
          <div className="flex gap-1">
            {trip.states.map((state: string) => (
              <Badge key={state} variant="secondary" className="bg-slate-100 text-slate-600 font-semibold">{state}</Badge>
            ))}
          </div>
        </TableCell>
        <TableCell>
          <StatusBadge status={trip.status} color={getOverallStatusColor(trip.status)} />
        </TableCell>
        <TableCell className="text-slate-600 font-medium">{trip.startDate}</TableCell>
        <TableCell className="text-right">
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={(e) => {
              e.stopPropagation();
              setLocation(`/trips/${trip.id}`);
            }}
          >
            View
          </Button>
        </TableCell>
      </TableRow>
      {isOpen && (
        <TableRow className="bg-slate-50/50 border-b-0">
          <TableCell colSpan={8} className="p-0 border-0">
            <div className="px-12 py-4 border-l-2 border-primary ml-4 my-2 bg-white rounded-r-lg shadow-sm border border-slate-200">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">State Filings</h4>
              <div className="space-y-3">
                {trip.stateStatuses.map((stateStatus: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="w-8 justify-center font-bold text-slate-700">{stateStatus.state}</Badge>
                      <StatusBadge status={stateStatus.status} color={stateStatus.color} />
                    </div>
                    {stateStatus.color === 'purple' && (
                      <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                        <FileText className="h-3.5 w-3.5" /> Auto-covered by Annual Permit
                      </span>
                    )}
                    {stateStatus.color === 'blue' && (
                      <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
                        <Cpu className="h-3.5 w-3.5" /> Managed by RPA Worker
                      </span>
                    )}
                    {stateStatus.color === 'orange' && (
                      <span className="text-xs text-orange-600 flex items-center gap-1.5 font-medium">
                        Action Required
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

function getOverallStatusColor(status: string) {
  if (status.includes("Approved") || status.includes("Completed") || status.includes("Covered")) return "green";
  if (status.includes("Failed")) return "red";
  if (status.includes("Required") || status.includes("Review")) return "orange";
  if (status.includes("Progress") || status.includes("Submitted")) return "blue";
  if (status.includes("Draft")) return "gray";
  return "yellow";
}
