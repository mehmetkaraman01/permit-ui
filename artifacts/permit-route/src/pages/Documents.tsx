import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Image as ImageIcon, Download, FileArchive, Search } from "lucide-react";
import { PaginationBar } from "@/components/ui/pagination";

import { Input } from "@/components/ui/input";
import { useStore } from "@/data/fakeData";

const PAGE_SIZE = 20;

export default function Documents() {
  const allDocuments = useStore((state) => state.documents);
  const selectedCompanyId = useStore((state) => state.selectedCompanyId);
  const documents = allDocuments.filter(d => d.companyId === selectedCompanyId);
  const [page, setPage] = useState(1);
  const pagedDocs = documents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const getIcon = (type: string) => {
    switch(type) {
      case 'pdf': return <FileText className="w-10 h-10 text-red-500" />;
      case 'image': return <ImageIcon className="w-10 h-10 text-blue-500" />;
      case 'zip': return <FileArchive className="w-10 h-10 text-amber-500" />;
      default: return <FileText className="w-10 h-10 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Document Library</h1>
          <p className="text-slate-500">All generated permits, screenshots, and attached files.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
          <Input placeholder="Search documents..." className="pl-9 bg-white" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {pagedDocs.map((doc) => (
          <Card key={doc.id} className="hover:border-primary/50 transition-colors group cursor-pointer shadow-sm">
            <CardContent className="p-4 flex flex-col items-center text-center h-full">
              <div className="w-full flex justify-end mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-primary">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
              <div className="mb-4 bg-slate-50 p-4 rounded-xl group-hover:bg-primary/5 transition-colors">
                {getIcon(doc.type)}
              </div>
              <p className="text-sm font-medium text-slate-700 line-clamp-2 w-full break-words group-hover:text-primary transition-colors">
                {doc.name}
              </p>
              <div className="mt-auto pt-2 flex items-center justify-center w-full gap-2">
                 <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase">{doc.type}</span>
                 <span className="text-xs text-slate-400">1.2 MB</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <PaginationBar page={page} pageSize={PAGE_SIZE} total={documents.length} onPageChange={setPage} />
    </div>
  );
}
