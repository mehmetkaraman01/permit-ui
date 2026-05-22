import { useState } from "react";
import { useStore } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Upload, AlertCircle } from "lucide-react";
import { PaginationBar } from "@/components/ui/pagination";

const PAGE_SIZE = 20;

export default function AnnualPermits() {
  const allPermits = useStore((state) => state.annualPermits);
  const selectedCompanyId = useStore((state) => state.selectedCompanyId);
  const permits = allPermits.filter(p => p.companyId === selectedCompanyId);
  const [page, setPage] = useState(1);
  const pagedPermits = permits.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Annual Permits</h1>
          <p className="text-slate-500">Manage active state annual permits to bypass RPA filings.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2 bg-white">
            <Upload className="w-4 h-4" />
            Upload PDF
          </Button>
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Add Annual Permit
          </Button>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3 shadow-sm">
        <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="font-semibold text-blue-900 text-sm">Matching Rules</h4>
          <p className="text-sm text-blue-800">
            Annual permits apply <strong>only</strong> to the listed truck + trailer combination. 
            During a trip filing, if the requested equipment exactly matches an active annual permit, the RPA filing is automatically skipped.
          </p>
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow>
                <TableHead className="font-semibold text-slate-900">Permit #</TableHead>
                <TableHead className="font-semibold text-slate-900">Company</TableHead>
                <TableHead className="font-semibold text-slate-900">Equipment</TableHead>
                <TableHead className="font-semibold text-slate-900">State</TableHead>
                <TableHead className="font-semibold text-slate-900">Type</TableHead>
                <TableHead className="font-semibold text-slate-900">Valid Dates</TableHead>
                <TableHead className="font-semibold text-slate-900">Coverage Limits</TableHead>
                <TableHead className="font-semibold text-slate-900">Status</TableHead>
                <TableHead className="text-right font-semibold text-slate-900">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagedPermits.map((permit) => (
                <TableRow key={permit.id} className="hover:bg-slate-50/50">
                  <TableCell className="font-semibold text-slate-900">{permit.id}</TableCell>
                  <TableCell className="text-sm">{permit.company}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                      <span>{permit.truck}</span>
                      <span className="text-slate-300">+</span>
                      <span>{permit.trailer}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-bold border-slate-300 bg-white shadow-sm">{permit.state}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{permit.type}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{permit.validFrom}</div>
                      <div className="text-slate-400">to {permit.validUntil}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[200px] truncate" title={permit.coverageLimits}>
                    {permit.coverageLimits}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={permit.status} color={permit.color} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="secondary" size="sm">View</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <PaginationBar page={page} pageSize={PAGE_SIZE} total={permits.length} onPageChange={setPage} />
      </Card>
    </div>
  );
}
