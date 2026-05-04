import { useStore } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";

export default function Equipment() {
  const tractors = useStore((state) => state.tractors);
  const trailers = useStore((state) => state.trailers);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Equipment Fleet</h1>
          <p className="text-slate-500">Manage tractors and trailers used for permit filings.</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Add Equipment
        </Button>
      </div>

      <Tabs defaultValue="tractors" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="tractors" className="w-32">Tractors</TabsTrigger>
          <TabsTrigger value="trailers" className="w-32">Trailers</TabsTrigger>
        </TabsList>
        
        <TabsContent value="tractors">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="font-semibold text-slate-900">Unit ID</TableHead>
                    <TableHead className="font-semibold text-slate-900">Make & Model</TableHead>
                    <TableHead className="font-semibold text-slate-900">License Plate</TableHead>
                    <TableHead className="font-semibold text-slate-900">Status</TableHead>
                    <TableHead className="text-right font-semibold text-slate-900">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tractors.map((tractor) => (
                    <TableRow key={tractor.id} className="hover:bg-slate-50/50">
                      <TableCell className="font-semibold text-slate-900">{tractor.id}</TableCell>
                      <TableCell className="font-medium text-slate-700">{tractor.make}</TableCell>
                      <TableCell className="text-slate-600">{tractor.plate}</TableCell>
                      <TableCell>
                        <StatusBadge 
                          status={tractor.status} 
                          color={tractor.status === "Active" ? "green" : tractor.status === "Maintenance" ? "orange" : "red"} 
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 hover:bg-primary/10">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
        
        <TabsContent value="trailers">
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80">
                  <TableRow>
                    <TableHead className="font-semibold text-slate-900">Unit ID</TableHead>
                    <TableHead className="font-semibold text-slate-900">Type</TableHead>
                    <TableHead className="font-semibold text-slate-900">Make & Model</TableHead>
                    <TableHead className="font-semibold text-slate-900">Length</TableHead>
                    <TableHead className="font-semibold text-slate-900">License Plate</TableHead>
                    <TableHead className="font-semibold text-slate-900">Status</TableHead>
                    <TableHead className="text-right font-semibold text-slate-900">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trailers.map((trailer) => (
                    <TableRow key={trailer.id} className="hover:bg-slate-50/50">
                      <TableCell className="font-semibold text-slate-900">{trailer.id}</TableCell>
                      <TableCell className="font-medium text-slate-700">{trailer.type}</TableCell>
                      <TableCell className="text-slate-600">{trailer.make}</TableCell>
                      <TableCell className="text-slate-600">{trailer.length}</TableCell>
                      <TableCell className="text-slate-600">{trailer.plate}</TableCell>
                      <TableCell>
                        <StatusBadge 
                          status={trailer.status} 
                          color={trailer.status === "Active" ? "green" : trailer.status === "Maintenance" ? "orange" : "red"} 
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 hover:bg-primary/10">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
