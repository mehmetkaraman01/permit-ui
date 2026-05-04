import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useStore } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Cpu, CheckCircle2, Clock, AlertCircle, RefreshCw, XCircle, Eye, FileText } from "lucide-react";

export default function RpaJobMonitor() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const jobs = useStore((state) => state.rpaJobs);
  const updateRpaJobStatus = useStore((state) => state.updateRpaJobStatus);
  
  const jobId = params.id || "RPA-2044";
  const job = jobs.find(j => j.id === jobId) || jobs[0];

  const handleApprove = () => {
    updateRpaJobStatus(job.id, "Submitted", "blue");
    toast({
      title: "Job Approved",
      description: "Bot is now submitting the form.",
      duration: 3000,
    });
  };

  const isWaitingReview = job.status === "Waiting Admin Review";

  const steps = [
    { label: "Queued", status: "completed", time: "09:46 AM" },
    { label: "Logging In", status: "completed", time: "09:47 AM" },
    { label: "MFA", status: "skipped", time: "09:47 AM" },
    { label: "Navigating to Permit Form", status: "completed", time: "09:48 AM" },
    { label: "Filling Company Info", status: "completed", time: "09:49 AM" },
    { label: "Filling Equipment Info", status: "completed", time: "09:50 AM" },
    { label: "Filling Load Info", status: "completed", time: "09:50 AM" },
    { label: "Filling Route Info", status: "completed", time: "09:51 AM" },
    { label: "Uploading Documents", status: "completed", time: "09:51 AM" },
    { label: "Review Screen Captured", status: "completed", time: "09:52 AM" },
    { label: "Waiting for Admin Approval", status: isWaitingReview ? "active" : "completed", time: isWaitingReview ? "Running..." : "09:55 AM" },
    { label: "Submitting", status: isWaitingReview ? "pending" : (job.status === "Completed" ? "completed" : "active"), time: "" },
    { label: "Confirmation Captured", status: job.status === "Completed" ? "completed" : "pending", time: "" },
    { label: "Completed", status: job.status === "Completed" ? "completed" : "pending", time: "" },
  ];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
        <button onClick={() => setLocation("/rpa-jobs")} className="hover:text-slate-900 flex items-center gap-1 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to RPA Jobs
        </button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg text-white">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight text-white">{job.id}</h1>
            <StatusBadge status={job.status} color={job.color} />
            {isWaitingReview && (
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300 font-medium">
            <div className="flex items-center gap-1.5 text-slate-100">
              <Badge variant="outline" className="border-slate-600 bg-slate-800 text-white">{job.state}</Badge>
              {job.adapter}
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-600"></div>
            <div className="flex items-center gap-1.5 hover:text-primary cursor-pointer transition-colors" onClick={() => setLocation(`/trips/${job.tripId}`)}>
              Trip: {job.tripId}
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-600"></div>
            <div className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> Updated {job.lastUpdated}</div>
          </div>
        </div>
        
        {isWaitingReview && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="border-slate-700 text-white hover:bg-slate-800 hover:text-white bg-slate-900">
              Cancel Job
            </Button>
            <Button variant="outline" className="border-slate-700 text-white hover:bg-slate-800 hover:text-white bg-slate-900">
              Take Over Manually
            </Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white border-0 shadow-emerald-900/50 shadow-lg" onClick={handleApprove}>
              <CheckCircle2 className="w-4 h-4 mr-2" /> Approve & Submit
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50 border-b border-slate-100 py-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-base flex items-center gap-2">
                  <Eye className="w-4 h-4 text-slate-500" />
                  Portal Screen Preview
                </CardTitle>
                <Badge variant="outline" className="bg-white">Review Screen</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="bg-slate-200 aspect-video relative flex flex-col">
                <div className="h-8 bg-slate-300 border-b border-slate-400 flex items-center px-4 gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                  </div>
                  <div className="bg-white/50 rounded text-[10px] px-2 py-0.5 flex-1 mx-4 font-mono text-slate-600 text-center">
                    https://{job.state.toLowerCase()}-portal.fake-state.gov/permit/review
                  </div>
                </div>
                <div className="flex-1 p-8 flex items-center justify-center relative bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjY2NjIiAvPgo8L3N2Zz4=')]">
                   <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-xl border border-slate-200 max-w-sm text-center">
                     <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                     <h3 className="font-semibold text-slate-700 mb-1">State Portal Form Preview</h3>
                     <p className="text-sm text-slate-500 mb-4">The RPA bot has filled out all required fields and captured the final review screen for your approval.</p>
                     <Button variant="outline" className="w-full">View Full Screenshot Image</Button>
                   </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="border-slate-200 shadow-sm h-full">
            <CardHeader className="bg-slate-50 border-b border-slate-100 py-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Cpu className="w-4 h-4 text-slate-500" />
                Execution Log
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-4 space-y-0 relative">
                <div className="absolute left-6 top-4 bottom-4 w-px bg-slate-200 z-0"></div>
                {steps.map((step, idx) => (
                  <div key={idx} className={`relative z-10 flex gap-4 items-start ${idx !== steps.length - 1 ? 'pb-5' : ''}`}>
                    <div className={`mt-0.5 w-4 h-4 rounded-full flex-shrink-0 border-2 flex items-center justify-center ${
                      step.status === "completed" ? "bg-emerald-500 border-emerald-500" :
                      step.status === "active" ? "bg-white border-blue-500 ring-4 ring-blue-500/20" :
                      step.status === "skipped" ? "bg-slate-200 border-slate-300" :
                      "bg-white border-slate-300"
                    }`}>
                      {step.status === "completed" && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </div>
                    <div className="flex-1">
                      <div className={`text-sm font-medium ${
                        step.status === "completed" ? "text-slate-700" :
                        step.status === "active" ? "text-blue-700 font-bold" :
                        step.status === "skipped" ? "text-slate-400 line-through" :
                        "text-slate-400"
                      }`}>
                        {step.label}
                      </div>
                      {step.time && (
                        <div className="text-xs text-slate-500 font-mono mt-0.5">{step.time}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
