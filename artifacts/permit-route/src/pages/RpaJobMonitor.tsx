import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { useStore } from "@/data/fakeData";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Cpu, CheckCircle2, Clock, AlertCircle, XCircle,
  Eye, FileText, LogIn, Navigation, Building2, Truck, Weight,
  Route, Upload, Camera, Send, Award, Loader2
} from "lucide-react";

const ALL_STEPS = [
  {
    label: "Queued",
    icon: Clock,
    delay: 1200,
    screen: null,
  },
  {
    label: "Logging In",
    icon: LogIn,
    delay: 2200,
    screen: {
      url: "https://ca-portal.fake-state.gov/login",
      title: "State Portal — Sign In",
      content: "login",
    },
  },
  {
    label: "MFA",
    icon: AlertCircle,
    delay: 900,
    skipped: true,
    screen: null,
  },
  {
    label: "Navigating to Permit Form",
    icon: Navigation,
    delay: 2000,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/new",
      title: "New Permit Application",
      content: "navigate",
    },
  },
  {
    label: "Filling Company Info",
    icon: Building2,
    delay: 2200,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/new/company",
      title: "Step 1 of 5 — Company Information",
      content: "company",
    },
  },
  {
    label: "Filling Equipment Info",
    icon: Truck,
    delay: 2000,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/new/equipment",
      title: "Step 2 of 5 — Equipment Details",
      content: "equipment",
    },
  },
  {
    label: "Filling Load Info",
    icon: Weight,
    delay: 2000,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/new/load",
      title: "Step 3 of 5 — Load & Dimensions",
      content: "load",
    },
  },
  {
    label: "Filling Route Info",
    icon: Route,
    delay: 2200,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/new/route",
      title: "Step 4 of 5 — Route Information",
      content: "route",
    },
  },
  {
    label: "Uploading Documents",
    icon: Upload,
    delay: 2800,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/new/documents",
      title: "Step 5 of 5 — Supporting Documents",
      content: "docs",
    },
  },
  {
    label: "Review Screen Captured",
    icon: Camera,
    delay: 1800,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/new/review",
      title: "Review & Submit",
      content: "review",
    },
  },
  {
    label: "Waiting for Admin Approval",
    icon: Clock,
    delay: Infinity,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/new/review",
      title: "Review Screen",
      content: "review",
    },
  },
  {
    label: "Submitting",
    icon: Send,
    delay: 3200,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/new/submitting",
      title: "Submitting Application…",
      content: "submitting",
    },
  },
  {
    label: "Confirmation Captured",
    icon: Camera,
    delay: 2000,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/confirm/CA-2026-9921",
      title: "Application Submitted",
      content: "confirm",
    },
  },
  {
    label: "Completed",
    icon: Award,
    delay: 0,
    screen: {
      url: "https://ca-portal.fake-state.gov/permits/confirm/CA-2026-9921",
      title: "Permit Issued",
      content: "confirm",
    },
  },
];

const WAIT_STEP = 10;
const DONE_STEP = ALL_STEPS.length - 1;

function PortalScreenContent({ content, isActive }: { content: string | null; isActive: boolean }) {
  const typing = isActive;

  if (!content) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center text-slate-400">
        <Loader2 className="w-8 h-8 mx-auto mb-2 animate-spin" />
        <p className="text-sm">Connecting to state portal…</p>
      </div>
    </div>
  );

  if (content === "login") return (
    <div className="flex-1 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg border border-slate-200 w-64 p-5 text-center">
        <div className="w-10 h-10 bg-blue-700 rounded mx-auto mb-3 flex items-center justify-center">
          <span className="text-white font-bold text-xs">CA</span>
        </div>
        <h3 className="font-semibold text-slate-800 mb-3 text-sm">California Permit Portal</h3>
        <div className="space-y-2 text-left">
          <div>
            <label className="text-[10px] text-slate-500 uppercase font-medium">Username</label>
            <div className="mt-0.5 h-7 bg-slate-50 border border-slate-300 rounded px-2 flex items-center">
              <span className="text-xs text-slate-700 font-mono">ca-bot@lonestarheavyhaul.com</span>
            </div>
          </div>
          <div>
            <label className="text-[10px] text-slate-500 uppercase font-medium">Password</label>
            <div className="mt-0.5 h-7 bg-slate-50 border border-slate-300 rounded px-2 flex items-center">
              <span className="text-xs text-slate-400">••••••••••••</span>
            </div>
          </div>
          <div className={`mt-1 h-7 bg-blue-700 rounded flex items-center justify-center transition-all ${typing ? "opacity-100" : "opacity-60"}`}>
            <span className="text-white text-xs font-semibold">{typing ? "Signing in…" : "Sign In"}</span>
          </div>
        </div>
      </div>
    </div>
  );

  if (content === "navigate") return (
    <div className="flex-1 p-4 overflow-hidden">
      <div className="bg-white rounded border border-slate-200 h-full p-3">
        <div className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide mb-2">Permit Applications</div>
        <div className="space-y-1">
          {["OS/OW Single Trip", "Annual Blanket", "Superload", "Emergency Permit"].map((item, i) => (
            <div key={i} className={`flex items-center justify-between px-2 py-1.5 rounded text-xs ${i === 0 ? "bg-blue-50 border border-blue-200 text-blue-800 font-medium" : "text-slate-500"}`}>
              <span>{item}</span>
              {i === 0 && <span className="text-[9px] bg-blue-700 text-white px-1.5 py-0.5 rounded">Selected</span>}
            </div>
          ))}
        </div>
        {typing && <div className="mt-3 flex items-center gap-1.5 text-[10px] text-blue-600"><Loader2 className="w-3 h-3 animate-spin" />Navigating to form…</div>}
      </div>
    </div>
  );

  if (content === "company") return (
    <div className="flex-1 p-3 overflow-hidden">
      <div className="bg-white rounded border border-slate-200 p-3 h-full">
        <div className="text-[10px] font-bold text-slate-700 mb-2">Company Information</div>
        <div className="space-y-2">
          {[
            { label: "Carrier Name", value: "Lone Star Heavy Haul LLC" },
            { label: "USDOT #", value: "2847192" },
            { label: "MC #", value: "MC-992847" },
            { label: "Contact", value: "Michael Carter" },
          ].map((f, i) => (
            <div key={i}>
              <div className="text-[9px] text-slate-400 uppercase mb-0.5">{f.label}</div>
              <div className={`h-6 bg-slate-50 border rounded px-1.5 flex items-center text-[10px] font-mono text-slate-700 transition-all ${typing && i === 3 ? "border-blue-400 bg-blue-50" : "border-slate-200"}`}>
                {f.value}{typing && i === 3 ? <span className="ml-0.5 animate-pulse text-blue-500">|</span> : ""}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (content === "equipment") return (
    <div className="flex-1 p-3 overflow-hidden">
      <div className="bg-white rounded border border-slate-200 p-3 h-full">
        <div className="text-[10px] font-bold text-slate-700 mb-2">Equipment Details</div>
        <div className="space-y-2">
          {[
            { label: "Truck Unit #", value: "T-104" },
            { label: "Trailer Unit #", value: "RGN-55", active: true },
            { label: "Year / Make", value: "2021 Kenworth W990" },
            { label: "License Plate", value: "TX-HH-4821" },
          ].map((f, i) => (
            <div key={i}>
              <div className="text-[9px] text-slate-400 uppercase mb-0.5">{f.label}</div>
              <div className={`h-6 rounded px-1.5 flex items-center text-[10px] font-mono transition-all ${f.active && typing ? "border-2 border-blue-400 bg-blue-50 text-blue-800" : "bg-slate-50 border border-slate-200 text-slate-700"}`}>
                {f.value}{f.active && typing ? <span className="ml-0.5 animate-pulse text-blue-500">|</span> : ""}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (content === "load") return (
    <div className="flex-1 p-3 overflow-hidden">
      <div className="bg-white rounded border border-slate-200 p-3 h-full">
        <div className="text-[10px] font-bold text-slate-700 mb-2">Load & Dimensions</div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Gross Weight", value: "148,000 lbs", active: false },
            { label: "Load Type", value: "Excavator", active: false },
            { label: "Length", value: "85 ft", active: true },
            { label: "Width", value: "14 ft 6 in", active: false },
            { label: "Height", value: "14 ft 2 in", active: false },
            { label: "Overhang", value: "12 ft rear", active: false },
          ].map((f, i) => (
            <div key={i}>
              <div className="text-[9px] text-slate-400 uppercase mb-0.5">{f.label}</div>
              <div className={`h-6 rounded px-1.5 flex items-center text-[10px] font-mono transition-all ${f.active && typing ? "border-2 border-blue-400 bg-blue-50 text-blue-800" : "bg-slate-50 border border-slate-200 text-slate-700"}`}>
                {f.value}{f.active && typing ? <span className="ml-0.5 animate-pulse text-blue-500">|</span> : ""}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (content === "route") return (
    <div className="flex-1 p-3 overflow-hidden">
      <div className="bg-white rounded border border-slate-200 p-3 h-full">
        <div className="text-[10px] font-bold text-slate-700 mb-2">Route Information</div>
        <div className="space-y-2">
          {[
            { label: "Origin", value: "Houston, TX 77001" },
            { label: "Destination", value: "Fresno, CA 93706", active: true },
            { label: "Entry Point (CA)", value: "I-10 at Blythe, CA" },
            { label: "Exit Point (CA)", value: "CA-99 at Fresno" },
          ].map((f, i) => (
            <div key={i}>
              <div className="text-[9px] text-slate-400 uppercase mb-0.5">{f.label}</div>
              <div className={`h-6 rounded px-1.5 flex items-center text-[10px] font-mono transition-all ${f.active && typing ? "border-2 border-blue-400 bg-blue-50 text-blue-800" : "bg-slate-50 border border-slate-200 text-slate-700"}`}>
                {f.value}{f.active && typing ? <span className="ml-0.5 animate-pulse text-blue-500">|</span> : ""}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (content === "docs") return (
    <div className="flex-1 p-3 overflow-hidden">
      <div className="bg-white rounded border border-slate-200 p-3 h-full">
        <div className="text-[10px] font-bold text-slate-700 mb-2">Document Upload</div>
        <div className="space-y-1.5">
          {[
            { name: "Insurance_Certificate.pdf", done: true },
            { name: "Vehicle_Registration_T104.pdf", done: true },
            { name: "Trailer_Reg_RGN55.pdf", done: typing },
            { name: "Load_Description.pdf", done: false },
          ].map((f, i) => (
            <div key={i} className={`flex items-center gap-2 p-1.5 rounded text-[10px] ${f.done ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-400"}`}>
              {f.done ? (typing && i === 2 ? <Loader2 className="w-3 h-3 animate-spin text-blue-500 shrink-0" /> : <CheckCircle2 className="w-3 h-3 shrink-0" />) : <div className="w-3 h-3 rounded border border-slate-300 shrink-0" />}
              <span className="font-mono truncate">{f.name}</span>
            </div>
          ))}
        </div>
        {typing && <div className="mt-2 flex items-center gap-1.5 text-[10px] text-blue-600"><Loader2 className="w-3 h-3 animate-spin" />Uploading Trailer_Reg_RGN55.pdf…</div>}
      </div>
    </div>
  );

  if (content === "review") return (
    <div className="flex-1 p-3 overflow-hidden">
      <div className="bg-white rounded border border-slate-200 p-3 h-full text-[10px]">
        <div className="font-bold text-slate-700 mb-2 text-[11px]">Review & Submit — Permit Application</div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 mb-3">
          {[
            ["Carrier", "Lone Star Heavy Haul LLC"],
            ["Truck", "T-104 / 2021 Kenworth W990"],
            ["Trailer", "RGN-55"],
            ["Weight", "148,000 lbs gross"],
            ["Route", "Houston TX → Fresno CA"],
            ["Permit Type", "OS/OW Single Trip"],
          ].map(([k, v], i) => (
            <div key={i}>
              <span className="text-slate-400 uppercase">{k}: </span>
              <span className="text-slate-700 font-medium">{v}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-100 pt-2 flex items-center justify-between">
          <span className="text-slate-500">All fields verified ✓</span>
          <div className="px-2 py-1 bg-amber-100 rounded border border-amber-300 text-amber-800 font-semibold">Awaiting Approval</div>
        </div>
      </div>
    </div>
  );

  if (content === "submitting") return (
    <div className="flex-1 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">Submitting to State Portal…</p>
        <p className="text-xs text-slate-400 mt-1">Please do not close this window</p>
      </div>
    </div>
  );

  if (content === "confirm") return (
    <div className="flex-1 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow border border-slate-200 p-5 text-center max-w-xs">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 className="w-7 h-7 text-emerald-600" />
        </div>
        <h3 className="font-bold text-slate-800 mb-1">Application Submitted!</h3>
        <p className="text-xs text-slate-500 mb-3">Your permit application has been received by the California DMV.</p>
        <div className="bg-slate-50 rounded border border-slate-200 p-2 font-mono text-sm font-bold text-blue-700">
          CA-2026-9921
        </div>
        <p className="text-[10px] text-slate-400 mt-2">Confirmation number</p>
      </div>
    </div>
  );

  return null;
}

export default function RpaJobMonitor() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const jobs = useStore((state) => state.rpaJobs);
  const updateRpaJobStatus = useStore((state) => state.updateRpaJobStatus);
  const addNotification = useStore((state) => state.addNotification);

  const jobId = params.id || "RPA-2044";
  const job = jobs.find(j => j.id === jobId) || jobs[0];

  const [simStep, setSimStep] = useState(0);
  const [approved, setApproved] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifiedRef = useRef(false);

  useEffect(() => {
    if (simStep === WAIT_STEP && !approved && !notifiedRef.current) {
      notifiedRef.current = true;
      addNotification({
        id: `notif-wait-${job.id}-${Date.now()}`,
        title: "RPA Bot Needs Approval",
        message: `${job.id} has filled the ${job.state} state portal form and is waiting for your approval before submitting.`,
        type: "warning",
        link: `/rpa-jobs/${job.id}`,
        read: false,
        timestamp: new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true }),
      });
      toast({
        title: "Action Required — RPA Bot Waiting",
        description: `${job.id} needs your approval to submit the ${job.state} permit form.`,
        duration: 6000,
      });
    }
  }, [simStep, approved]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (simStep >= DONE_STEP) {
      setIsDone(true);
      return;
    }

    if (simStep === WAIT_STEP && !approved) {
      return;
    }

    const delay = ALL_STEPS[simStep].delay;
    if (delay === Infinity || delay === 0) return;

    timerRef.current = setTimeout(() => {
      setSimStep(prev => prev + 1);
    }, delay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [simStep, approved]);

  const isAtWait = simStep === WAIT_STEP && !approved;
  const isCompleted = isDone;

  const currentScreen = ALL_STEPS[simStep]?.screen || null;

  const handleApprove = () => {
    setApproved(true);
    updateRpaJobStatus(job.id, "Submitted", "blue");
    toast({
      title: "Approved — Bot is now submitting",
      description: "The RPA bot will complete the submission and capture the confirmation number.",
      duration: 4000,
    });
    setSimStep(WAIT_STEP + 1);
  };

  const handleRestart = () => {
    setSimStep(0);
    setApproved(false);
    setIsDone(false);
    updateRpaJobStatus(job.id, "Waiting Admin Review", "yellow");
  };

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
            {isCompleted ? (
              <StatusBadge status="Completed" color="green" />
            ) : isAtWait ? (
              <StatusBadge status="Waiting Admin Review" color="yellow" />
            ) : simStep > WAIT_STEP ? (
              <StatusBadge status="Submitting" color="blue" />
            ) : (
              <StatusBadge status="Running" color="blue" />
            )}
            {isAtWait && (
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
              </span>
            )}
            {!isAtWait && !isCompleted && (
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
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

        <div className="flex flex-wrap gap-2">
          {isAtWait && (
            <>
              <Button variant="outline" className="border-slate-700 text-white hover:bg-slate-800 hover:text-white bg-slate-900">
                <XCircle className="w-4 h-4 mr-2" /> Cancel Job
              </Button>
              <Button variant="outline" className="border-slate-700 text-white hover:bg-slate-800 hover:text-white bg-slate-900">
                Take Over Manually
              </Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white border-0 shadow-emerald-900/50 shadow-lg" onClick={handleApprove}>
                <CheckCircle2 className="w-4 h-4 mr-2" /> Approve & Submit
              </Button>
            </>
          )}
          {isCompleted && (
            <Button variant="outline" className="border-slate-700 text-white hover:bg-slate-800 hover:text-white bg-slate-900" onClick={handleRestart}>
              <Loader2 className="w-4 h-4 mr-2" /> Replay Demo
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50 border-b border-slate-100 py-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-base flex items-center gap-2">
                  <Eye className="w-4 h-4 text-slate-500" />
                  Bot Browser View
                </CardTitle>
                <Badge variant="outline" className="bg-white text-xs">
                  {currentScreen ? currentScreen.title : "Connecting…"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="bg-slate-200 aspect-video relative flex flex-col">
                <div className="h-8 bg-slate-300 border-b border-slate-400 flex items-center px-4 gap-2 shrink-0">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                  </div>
                  <div className="bg-white/50 rounded text-[10px] px-2 py-0.5 flex-1 mx-4 font-mono text-slate-600 text-center truncate">
                    {currentScreen?.url || `https://ca-portal.fake-state.gov/`}
                  </div>
                </div>
                <div className="flex-1 flex flex-col overflow-hidden bg-slate-100 relative">
                  {!isCompleted && !isAtWait && simStep < DONE_STEP && (
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-slate-200 overflow-hidden z-10">
                      <div
                        className="h-full bg-blue-500 transition-all ease-linear"
                        style={{ width: "100%", animation: `progress-shrink ${(ALL_STEPS[simStep]?.delay ?? 2000)}ms linear forwards` }}
                      />
                    </div>
                  )}
                  <PortalScreenContent
                    content={currentScreen?.content ?? null}
                    isActive={!isAtWait && !isCompleted && simStep < DONE_STEP}
                  />
                  {isAtWait && (
                    <div className="absolute inset-0 bg-amber-50/80 backdrop-blur-[2px] flex items-center justify-center">
                      <div className="bg-white rounded-xl shadow-xl border border-amber-300 p-5 max-w-xs text-center">
                        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <FileText className="w-6 h-6 text-amber-600" />
                        </div>
                        <h3 className="font-semibold text-slate-800 mb-1">Review Required</h3>
                        <p className="text-sm text-slate-500 mb-4">The bot has completed all form fields. Please review the information above and approve submission.</p>
                        <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleApprove}>
                          <CheckCircle2 className="w-4 h-4 mr-2" /> Approve & Submit
                        </Button>
                      </div>
                    </div>
                  )}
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
              <div className="p-4 space-y-0 relative overflow-auto max-h-[420px]">
                <div className="absolute left-6 top-4 bottom-4 w-px bg-slate-200 z-0"></div>
                {ALL_STEPS.map((step, idx) => {
                  const stepStatus =
                    idx < simStep ? (step.skipped ? "skipped" : "completed") :
                    idx === simStep ? "active" :
                    "pending";
                  const StepIcon = step.icon;
                  return (
                    <div
                      key={idx}
                      className={`relative z-10 flex gap-4 items-start transition-all duration-500 ${idx !== ALL_STEPS.length - 1 ? "pb-4" : ""} ${idx > simStep + 1 ? "opacity-30" : ""}`}
                    >
                      <div className={`mt-0.5 w-4 h-4 rounded-full flex-shrink-0 border-2 flex items-center justify-center transition-all duration-300 ${
                        stepStatus === "completed" ? "bg-emerald-500 border-emerald-500" :
                        stepStatus === "active" ? "bg-white border-blue-500 ring-4 ring-blue-500/20" :
                        stepStatus === "skipped" ? "bg-slate-100 border-slate-300" :
                        "bg-white border-slate-300"
                      }`}>
                        {stepStatus === "completed" && !step.skipped && <CheckCircle2 className="w-3 h-3 text-white" />}
                        {stepStatus === "active" && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-medium flex items-center gap-1.5 transition-colors duration-300 ${
                          stepStatus === "completed" ? "text-slate-600" :
                          stepStatus === "active" ? "text-blue-700 font-bold" :
                          stepStatus === "skipped" ? "text-slate-400 line-through" :
                          "text-slate-300"
                        }`}>
                          <StepIcon className="w-3 h-3 shrink-0" />
                          {step.label}
                        </div>
                        {stepStatus === "active" && !step.skipped && (
                          <div className="text-xs text-blue-500 font-mono mt-0.5 flex items-center gap-1">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            {idx === WAIT_STEP ? "Waiting for approval…" : "Running…"}
                          </div>
                        )}
                        {stepStatus === "completed" && !step.skipped && (
                          <div className="text-xs text-emerald-600 font-mono mt-0.5">Done</div>
                        )}
                        {stepStatus === "skipped" && (
                          <div className="text-xs text-slate-400 font-mono mt-0.5">Skipped</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <style>{`
        @keyframes progress-shrink {
          from { transform: scaleX(1); transform-origin: left; }
          to { transform: scaleX(0); transform-origin: left; }
        }
      `}</style>
    </div>
  );
}
