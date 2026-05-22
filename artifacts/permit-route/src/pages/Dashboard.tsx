import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useStore, dashboardStats } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, ChevronDown, ChevronRight, FileText, CheckCircle2, AlertCircle, Clock, AlertTriangle, FileWarning } from "lucide-react";
import { PaginationBar } from "@/components/ui/pagination";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const PAGE_SIZE = 20;

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const trips = useStore((state) => state.trips);
  const rpaJobs = useStore((state) => state.rpaJobs);
  const selectedCompanyId = useStore((state) => state.selectedCompanyId);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const companyTrips = trips.filter(t => t.companyId === selectedCompanyId);
  const stats = dashboardStats[selectedCompanyId] ?? { totalTrips: 0, filingInProgress: 0, waitingAdminReview: 0, approvedCovered: 0 };

  const draftCount   = companyTrips.filter(t => t.status === "Draft").length;
  const coveredCount = companyTrips.filter(t => t.stateStatuses.some(ss => ss.status === "Covered by Annual Permit")).length;
  const infoCount    = companyTrips.filter(t => t.stateStatuses.some(ss => ss.status === "Need More Info")).length;
  const failedRpa    = rpaJobs.filter(j => j.companyId === selectedCompanyId && j.status === "Failed").length;

  const filteredTrips = companyTrips.filter(trip => {
    const matchesSearch = trip.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          trip.route.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || trip.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  useEffect(() => { setPage(1); }, [searchTerm, statusFilter]);
  const pagedTrips = filteredTrips.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Carrier Dashboard</h1>
          <p className="text-slate-500">Overview of all active trips and permit filings.</p>
        </div>
        <Button onClick={() => setLocation("/trips/new")} className="gap-2" data-testid="button-new-trip">
          <Plus className="w-4 h-4" />
          New Trip
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-500">Total Trips</span>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-slate-900">{stats.totalTrips}</span>
              <span className="text-sm text-slate-500 mb-1">active</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-500">Filing In Progress</span>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="text-2xl font-bold text-slate-900">{stats.filingInProgress}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-500">Waiting Admin Review</span>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-500" />
              <span className="text-2xl font-bold text-slate-900">{stats.waitingAdminReview}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-500">Approved / Covered</span>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="text-2xl font-bold text-slate-900">{stats.approvedCovered}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-100 rounded-lg p-3 border border-slate-200 flex justify-between items-center">
          <span className="text-sm text-slate-600">Draft</span>
          <span className="font-semibold">{draftCount}</span>
        </div>
        <div className="bg-purple-50 rounded-lg p-3 border border-purple-100 flex justify-between items-center">
          <span className="text-sm text-purple-700">Covered by Annual Permit</span>
          <span className="font-semibold text-purple-900">{coveredCount}</span>
        </div>
        <div className="bg-orange-50 rounded-lg p-3 border border-orange-100 flex justify-between items-center">
          <span className="text-sm text-orange-700">Need More Info</span>
          <span className="font-semibold text-orange-900">{infoCount}</span>
        </div>
        <div className="bg-red-50 rounded-lg p-3 border border-red-100 flex justify-between items-center">
          <span className="text-sm text-red-700">Failed RPA Jobs</span>
          <span className="font-semibold text-red-900">{failedRpa}</span>
        </div>
      </div>

      {/* Main Table Area */}
      <Card>
        <CardHeader className="px-6 py-4 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle className="text-lg">Recent Trips</CardTitle>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                <Input 
                  placeholder="Search trips..." 
                  className="pl-9 bg-slate-50"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] bg-slate-50">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Partially Filed">Partially Filed</SelectItem>
                  <SelectItem value="Filing In Progress">Filing In Progress</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="New Filing Required">New Filing Required</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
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
                  <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                    No trips found matching your filters.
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
        <TableCell className="font-medium">{trip.id}</TableCell>
        <TableCell>{trip.route}</TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-slate-100">{trip.truck}</Badge>
            <span className="text-slate-400">+</span>
            <Badge variant="secondary" className="bg-slate-100">{trip.trailer}</Badge>
          </div>
        </TableCell>
        <TableCell>
          <div className="flex gap-1">
            {trip.states.map((state: string) => (
              <Badge key={state} variant="outline" className="border-slate-300 text-slate-600">{state}</Badge>
            ))}
          </div>
        </TableCell>
        <TableCell>
          <StatusBadge status={trip.status} color={getOverallStatusColor(trip.status)} />
        </TableCell>
        <TableCell className="text-slate-600">{trip.startDate}</TableCell>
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
        <TableRow className="bg-slate-50/50 border-b-0 hover:bg-slate-50/50">
          <TableCell colSpan={8} className="p-0 border-0">
            <div className="px-12 py-4 border-l-2 border-primary ml-4 my-2 bg-white rounded-r-lg shadow-sm border border-slate-200">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">State Filings</h4>
              <div className="space-y-3">
                {trip.stateStatuses.map((stateStatus: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="w-8 justify-center font-bold">{stateStatus.state}</Badge>
                      <StatusBadge status={stateStatus.status} color={stateStatus.color} />
                    </div>
                    {stateStatus.color === 'purple' && (
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <FileText className="h-3 w-3" /> Auto-covered by Annual Permit
                      </span>
                    )}
                    {stateStatus.color === 'blue' && (
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Cpu className="h-3 w-3" /> Managed by RPA Worker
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

function Cpu(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>;
}
