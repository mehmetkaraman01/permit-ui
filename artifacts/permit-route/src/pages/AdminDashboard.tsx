import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, ShieldAlert, Cpu, FileWarning, CheckCircle2 } from "lucide-react";
import { PaginationBar } from "@/components/ui/pagination";

const PAGE_SIZE = 20;

export default function AdminDashboard() {
  const [, setLocation] = useLocation();

  const reviews = [
    { tripId: "TRIP-1005", state: "TX", issue: "Trailer mismatch", permit: "TX-ANN-88421" },
    { tripId: "TRIP-1007", state: "CA", issue: "Tractor mismatch", permit: "CA-ANN-44192" },
    { tripId: "TRIP-1014", state: "TX", issue: "Exceeds width limit", permit: "TX-ANN-55710" },
    { tripId: "TRIP-1015", state: "CA", issue: "Permit expired", permit: "CA-ANN-66182" },
    { tripId: "TRIP-1016", state: "TX", issue: "Needs route restriction review", permit: "TX-ANN-90218" },
    { tripId: "TRIP-1017", state: "CA", issue: "Equipment combination mismatch", permit: "No exact match" },
    { tripId: "TRIP-1018", state: "TX", issue: "Wrong permit type", permit: "TX-ANN-12290" },
    { tripId: "TRIP-1019", state: "CA", issue: "Annual permit expiring soon", permit: "CA-ANN-11873" },
    { tripId: "TRIP-1020", state: "TX", issue: "Admin override requested", permit: "TX-ANN-88421" },
    { tripId: "TRIP-1021", state: "CA", issue: "No annual permit found", permit: "—" },
  ];
  const [page, setPage] = useState(1);
  const pagedReviews = reviews.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">System Admin Dashboard</h1>
          <p className="text-slate-500">Global overview and exception queue management.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-t-4 border-t-primary shadow-sm">
          <CardContent className="p-4">
            <span className="text-sm font-medium text-slate-500 block mb-1">New Trips</span>
            <span className="text-3xl font-bold text-slate-900">8</span>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-orange-500 shadow-sm bg-orange-50/30">
          <CardContent className="p-4">
             <div className="flex items-center gap-2 mb-1">
              <FileWarning className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-medium text-slate-600">Coverage Review Needed</span>
            </div>
            <span className="text-3xl font-bold text-orange-600">3</span>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-yellow-500 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Cpu className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium text-slate-500">Waiting RPA Approval</span>
            </div>
            <span className="text-3xl font-bold text-slate-900">2</span>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-emerald-500 shadow-sm">
          <CardContent className="p-4">
            <span className="text-sm font-medium text-slate-500 block mb-1">Approved Today</span>
            <span className="text-3xl font-bold text-slate-900">4</span>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-red-50 rounded-lg p-3 border border-red-100 flex justify-between items-center text-sm">
          <span className="text-red-700 flex items-center gap-1.5"><AlertCircle className="w-4 h-4" /> Failed RPA Jobs</span>
          <span className="font-bold text-red-900">1</span>
        </div>
        <div className="bg-orange-50 rounded-lg p-3 border border-orange-100 flex justify-between items-center text-sm">
          <span className="text-orange-700 flex items-center gap-1.5"><ShieldAlert className="w-4 h-4" /> Waiting MFA</span>
          <span className="font-bold text-orange-900">1</span>
        </div>
        <div className="bg-blue-50 rounded-lg p-3 border border-blue-100 flex justify-between items-center text-sm">
          <span className="text-blue-700 flex items-center gap-1.5">Submitted to State</span>
          <span className="font-bold text-blue-900">12</span>
        </div>
        <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-100 flex justify-between items-center text-sm">
          <span className="text-yellow-700 flex items-center gap-1.5">Expiring Permits</span>
          <span className="font-bold text-yellow-900">2</span>
        </div>
      </div>

      <Card className="border-orange-200">
        <CardHeader className="bg-orange-50/50 border-b border-orange-100">
          <CardTitle className="text-lg flex items-center gap-2 text-orange-950">
            <FileWarning className="w-5 h-5 text-orange-500" />
            Coverage Review Queue
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-white">
              <TableRow>
                <TableHead className="font-semibold text-slate-900">Trip #</TableHead>
                <TableHead className="font-semibold text-slate-900 w-16">State</TableHead>
                <TableHead className="font-semibold text-slate-900">Issue / Reason</TableHead>
                <TableHead className="font-semibold text-slate-900">Related Permit</TableHead>
                <TableHead className="text-right font-semibold text-slate-900">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagedReviews.map((rev, idx) => (
                <TableRow key={idx} className="hover:bg-slate-50/50">
                  <TableCell className="font-semibold text-slate-900">{rev.tripId}</TableCell>
                  <TableCell><Badge variant="outline" className="font-bold bg-white">{rev.state}</Badge></TableCell>
                  <TableCell className="font-medium text-slate-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-orange-400" />
                    {rev.issue}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-slate-500">{rev.permit}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      size="sm" 
                      className="bg-orange-600 hover:bg-orange-700 text-white shadow-sm"
                      onClick={() => setLocation(`/trips/${rev.tripId}`)}
                    >
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <PaginationBar page={page} pageSize={PAGE_SIZE} total={reviews.length} onPageChange={setPage} />
      </Card>
    </div>
  );
}
