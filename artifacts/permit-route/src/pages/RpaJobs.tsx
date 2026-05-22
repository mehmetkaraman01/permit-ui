import { useState } from "react";
import { useLocation } from "wouter";
import { useStore } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Cpu, RefreshCw, Play, XCircle, Search } from "lucide-react";
import { PaginationBar } from "@/components/ui/pagination";

import { Input } from "@/components/ui/input";

const PAGE_SIZE = 20;

export default function RpaJobs() {
  const [, setLocation] = useLocation();
  const allJobs = useStore((state) => state.rpaJobs);
  const selectedCompanyId = useStore((state) => state.selectedCompanyId);
  const jobs = allJobs.filter(j => j.companyId === selectedCompanyId);
  const [page, setPage] = useState(1);
  const pagedJobs = jobs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const runningCount = jobs.filter(j => j.status === "Running").length;
  const reviewCount  = jobs.filter(j => j.status === "Waiting Admin Review").length;
  const failedCount  = jobs.filter(j => j.status === "Failed").length;
  const queuedCount  = jobs.filter(j => j.status === "Queued").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">RPA Jobs</h1>
          <p className="text-slate-500">Monitor background bot operations for state portals.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2 bg-white">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-500">Running</span>
            <span className="text-2xl font-bold text-slate-900">{runningCount}</span>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-yellow-500 shadow-sm">
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-500">Waiting Admin Review</span>
            <span className="text-2xl font-bold text-slate-900">{reviewCount}</span>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500 shadow-sm">
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-500">Failed / Errors</span>
            <span className="text-2xl font-bold text-slate-900">{failedCount}</span>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-slate-300 shadow-sm">
          <CardContent className="p-4 flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-500">Queued</span>
            <span className="text-2xl font-bold text-slate-900">{queuedCount}</span>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-6 py-4 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <Input placeholder="Search jobs, trips..." className="pl-9 bg-slate-50" />
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-normal bg-slate-50">Filter: Active Today</Badge>
            </div>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow>
                <TableHead className="font-semibold text-slate-900">Job #</TableHead>
                <TableHead className="font-semibold text-slate-900">State</TableHead>
                <TableHead className="font-semibold text-slate-900">Trip #</TableHead>
                <TableHead className="font-semibold text-slate-900">Adapter</TableHead>
                <TableHead className="font-semibold text-slate-900">Status</TableHead>
                <TableHead className="font-semibold text-slate-900">Current Step</TableHead>
                <TableHead className="font-semibold text-slate-900">Last Updated</TableHead>
                <TableHead className="text-right font-semibold text-slate-900">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagedJobs.map((job) => (
                <TableRow key={job.id} className="hover:bg-slate-50/50">
                  <TableCell className="font-semibold text-slate-900">{job.id}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-bold border-slate-300 bg-white shadow-sm">{job.state}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="link" className="px-0 h-auto font-medium" onClick={() => setLocation(`/trips/${job.tripId}`)}>
                      {job.tripId}
                    </Button>
                  </TableCell>
                  <TableCell className="text-sm font-medium text-slate-600 flex items-center gap-1.5 mt-2">
                    <Cpu className="w-3.5 h-3.5 text-slate-400" />
                    {job.adapter}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={job.status} color={job.color} />
                  </TableCell>
                  <TableCell className="text-sm text-slate-700 font-medium">{job.currentStep}</TableCell>
                  <TableCell className="text-sm text-slate-500">{job.lastUpdated}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="secondary" 
                      size="sm"
                      onClick={() => setLocation(`/rpa-jobs/${job.id}`)}
                    >
                      View Monitor
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <PaginationBar page={page} pageSize={PAGE_SIZE} total={jobs.length} onPageChange={setPage} />
      </Card>
    </div>
  );
}
