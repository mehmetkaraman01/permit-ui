import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, ChevronRight, ChevronLeft, MapPin, Truck, Box, FileCheck, CheckSquare, Info } from "lucide-react";

const STEPS = [
  { id: 1, title: "Trip Info", icon: Info },
  { id: 2, title: "Route", icon: MapPin },
  { id: 3, title: "Equipment", icon: Truck },
  { id: 4, title: "Load", icon: Box },
  { id: 5, title: "Dimensions", icon: Box },
  { id: 6, title: "Axles", icon: Truck },
  { id: 7, title: "States", icon: MapPin },
  { id: 8, title: "Coverage", icon: FileCheck },
  { id: 9, title: "Review", icon: CheckSquare },
];

export default function NewTrip() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 9));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const handleSubmit = () => {
    toast({
      title: "Trip submitted",
      description: "TX covered by annual permit. CA RPA filing job created (RPA-2044).",
      duration: 5000,
    });
    setLocation("/trips/TRIP-1001");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">New Trip Wizard</h1>
          <p className="text-slate-500">Create a new permit trip filing request.</p>
        </div>
      </div>

      <Card className="border-0 shadow-md">
        <div className="flex flex-wrap border-b border-slate-100">
          {STEPS.map((step) => {
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            return (
              <div 
                key={step.id} 
                className={`flex items-center py-4 px-3 sm:px-6 cursor-pointer transition-colors flex-1 min-w-[100px] sm:min-w-0 justify-center sm:justify-start ${
                  isActive ? "border-b-2 border-primary bg-primary/5" : 
                  isCompleted ? "text-slate-600 hover:bg-slate-50" : "text-slate-400"
                }`}
                onClick={() => setCurrentStep(step.id)}
              >
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                    isActive ? "bg-primary text-white" : 
                    isCompleted ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.id}
                  </div>
                  <span className={`text-sm hidden sm:block ${isActive ? "font-bold text-primary" : isCompleted ? "font-medium" : ""}`}>
                    {step.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <CardContent className="p-6 sm:p-10 min-h-[400px]">
          {currentStep === 1 && <Step1 />}
          {currentStep === 2 && <Step2 />}
          {currentStep === 3 && <Step3 />}
          {currentStep === 4 && <Step4 />}
          {currentStep === 5 && <Step5 />}
          {currentStep === 6 && <Step6 />}
          {currentStep === 7 && <Step7 />}
          {currentStep === 8 && <Step8 />}
          {currentStep === 9 && <Step9 />}
        </CardContent>

        <div className="flex items-center justify-between p-6 border-t border-slate-100 bg-slate-50 rounded-b-lg">
          <Button 
            variant="outline" 
            onClick={prevStep} 
            disabled={currentStep === 1}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>
          
          {currentStep < 9 ? (
            <Button onClick={nextStep} className="gap-2">
              Next Step <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white" data-testid="button-submit-trip">
              Submit Trip <CheckCircle2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

function Step1() {
  return (
    <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Trip Information</h2>
        <p className="text-slate-500 text-sm">Basic details about this permit request.</p>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Trip Name</label>
          <Input defaultValue="Houston to Fresno Excavator Move" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Company</label>
            <Input defaultValue="Lone Star Heavy Haul LLC" disabled className="bg-slate-50" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Contact Name</label>
            <Input defaultValue="Michael Carter" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Permit Start Date</label>
            <Input type="date" defaultValue="2026-05-10" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Permit Type</label>
            <Select defaultValue="os_ow">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="os">Oversize Only</SelectItem>
                <SelectItem value="ow">Overweight Only</SelectItem>
                <SelectItem value="os_ow">Oversize + Overweight</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <label className="text-sm font-medium text-slate-700">Load/Pro #</label>
            <Input defaultValue="LOAD-88291" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Step2() {
  return (
    <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Origin & Destination</h2>
        <p className="text-slate-500 text-sm">Where is the load starting and ending?</p>
      </div>
      
      <div className="space-y-6">
        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">A</div>
            <h3 className="font-semibold">Origin</h3>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Address</label>
            <Input defaultValue="1100 Port Terminal Rd" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">City</label>
              <Input defaultValue="Houston" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">State</label>
                <Select defaultValue="TX">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TX">TX</SelectItem>
                    <SelectItem value="CA">CA</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Zip</label>
                <Input defaultValue="77029" />
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-xs font-bold text-white">B</div>
            <h3 className="font-semibold">Destination</h3>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Address</label>
            <Input defaultValue="4800 Industrial Way" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">City</label>
              <Input defaultValue="Fresno" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">State</label>
                <Select defaultValue="CA">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TX">TX</SelectItem>
                    <SelectItem value="CA">CA</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Zip</label>
                <Input defaultValue="93725" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step3() {
  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Equipment Selection</h2>
        <p className="text-slate-500 text-sm">Select the tractor and trailer for this trip.</p>
      </div>

      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-purple-600 mt-0.5" />
        <div>
          <h4 className="font-semibold text-purple-900 text-sm">Active Annual Permit Detected</h4>
          <p className="text-sm text-purple-700">This tractor + trailer combination has an active TX annual permit (TX-ANN-88421).</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="font-medium text-slate-900 border-b pb-2">Tractor</h3>
          <Select defaultValue="T-104">
            <SelectTrigger className="h-auto py-3">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="T-104">
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-900">T-104</span>
                  <span className="text-xs text-slate-500">2022 Peterbilt 389 • TX plate KJ9218</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          
          <Card className="bg-slate-50">
            <CardContent className="p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Make/Model:</span><span className="font-medium">2022 Peterbilt 389</span></div>
              <div className="flex justify-between"><span className="text-slate-500">VIN:</span><span className="font-medium">1XP4D49X5ND9182</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Plate:</span><span className="font-medium">TX KJ9218</span></div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="font-medium text-slate-900 border-b pb-2">Trailer</h3>
          <Select defaultValue="RGN-55">
            <SelectTrigger className="h-auto py-3">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="RGN-55">
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-900">RGN-55</span>
                  <span className="text-xs text-slate-500">2020 Fontaine RGN • 55ft</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>

          <Card className="bg-slate-50">
            <CardContent className="p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Type:</span><span className="font-medium">Lowboy/RGN</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Length:</span><span className="font-medium">55 ft</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Plate:</span><span className="font-medium">TX 77B-4412</span></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Step4() {
  return (
    <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Load Details</h2>
        <p className="text-slate-500 text-sm">Information about what is being hauled.</p>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Load Description</label>
          <Input defaultValue="Komatsu Excavator PC490" />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Make</label>
            <Input defaultValue="Komatsu" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Model</label>
            <Input defaultValue="PC490LC" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Serial Number</label>
            <Input defaultValue="KMTC490XJH129882" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Pieces</label>
            <Input type="number" defaultValue="1" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Trailer Type Needed</label>
            <Select defaultValue="rgn">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="rgn">RGN/Lowboy</SelectItem>
                <SelectItem value="step">Step Deck</SelectItem>
                <SelectItem value="flat">Flatbed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Loading Configuration</label>
            <Select defaultValue="single">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single Item</SelectItem>
                <SelectItem value="multiple">Multiple Items</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step5() {
  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Dimensions & Weights</h2>
        <p className="text-slate-500 text-sm">Enter the load dimensions and calculate totals.</p>
      </div>
      
      <div className="overflow-hidden border border-slate-200 rounded-lg">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-semibold text-slate-900">Measurement</TableHead>
              <TableHead className="font-semibold text-slate-900">Load Only</TableHead>
              <TableHead className="font-semibold text-slate-900 bg-primary/5">Total (Truck + Trailer + Load)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">Weight (lbs)</TableCell>
              <TableCell><Input defaultValue="108,000" className="w-32" /></TableCell>
              <TableCell className="bg-primary/5"><Input defaultValue="156,000" className="w-32 font-bold" /></TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Height</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Input defaultValue="11" className="w-16" /> <span className="text-sm text-slate-500">ft</span>
                  <Input defaultValue="4" className="w-16" /> <span className="text-sm text-slate-500">in</span>
                </div>
              </TableCell>
              <TableCell className="bg-primary/5">
                <div className="flex items-center gap-2">
                  <Input defaultValue="14" className="w-16 font-bold" /> <span className="text-sm text-slate-500">ft</span>
                  <Input defaultValue="2" className="w-16 font-bold" /> <span className="text-sm text-slate-500">in</span>
                </div>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Width</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Input defaultValue="12" className="w-16" /> <span className="text-sm text-slate-500">ft</span>
                  <Input defaultValue="6" className="w-16" /> <span className="text-sm text-slate-500">in</span>
                </div>
              </TableCell>
              <TableCell className="bg-primary/5">
                <div className="flex items-center gap-2">
                  <Input defaultValue="12" className="w-16 font-bold" /> <span className="text-sm text-slate-500">ft</span>
                  <Input defaultValue="6" className="w-16 font-bold" /> <span className="text-sm text-slate-500">in</span>
                </div>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Length</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Input defaultValue="38" className="w-16" /> <span className="text-sm text-slate-500">ft</span>
                  <Input defaultValue="0" className="w-16" /> <span className="text-sm text-slate-500">in</span>
                </div>
              </TableCell>
              <TableCell className="bg-primary/5">
                <div className="flex items-center gap-2">
                  <Input defaultValue="89" className="w-16 font-bold" /> <span className="text-sm text-slate-500">ft</span>
                  <Input defaultValue="0" className="w-16 font-bold" /> <span className="text-sm text-slate-500">in</span>
                </div>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium">Overhang</TableCell>
              <TableCell colSpan={2}>
                <div className="flex flex-wrap gap-6">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Front</label>
                    <div className="flex items-center gap-2">
                      <Input defaultValue="0" className="w-16" /> <span className="text-sm text-slate-500">ft</span>
                      <Input defaultValue="0" className="w-16" /> <span className="text-sm text-slate-500">in</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Rear</label>
                    <div className="flex items-center gap-2">
                      <Input defaultValue="4" className="w-16" /> <span className="text-sm text-slate-500">ft</span>
                      <Input defaultValue="6" className="w-16" /> <span className="text-sm text-slate-500">in</span>
                    </div>
                  </div>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function Step6() {
  const axles = [
    { num: 1, weight: "12,000", spacing: "—" },
    { num: 2, weight: "17,000", spacing: "14' 2\"" },
    { num: 3, weight: "17,000", spacing: "4' 6\"" },
    { num: 4, weight: "20,000", spacing: "25' 0\"" },
    { num: 5, weight: "20,000", spacing: "4' 6\"" },
    { num: 6, weight: "20,000", spacing: "14' 0\"" },
    { num: 7, weight: "20,000", spacing: "4' 6\"" },
  ];

  return (
    <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-xl font-semibold mb-1">Axle Configuration</h2>
          <p className="text-slate-500 text-sm">Define weights and spacings per axle.</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-500">Total Gross Weight</div>
          <div className="text-xl font-bold text-slate-900">156,000 lbs</div>
        </div>
      </div>
      
      <div className="overflow-hidden border border-slate-200 rounded-lg">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-20 text-center font-semibold text-slate-900">Axle</TableHead>
              <TableHead className="font-semibold text-slate-900">Weight (lbs)</TableHead>
              <TableHead className="font-semibold text-slate-900">Spacing (from prev)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {axles.map((axle) => (
              <TableRow key={axle.num}>
                <TableCell className="text-center font-medium bg-slate-50/50">{axle.num}</TableCell>
                <TableCell>
                  <Input defaultValue={axle.weight} className="w-32" />
                </TableCell>
                <TableCell>
                  {axle.num === 1 ? (
                    <span className="text-slate-400 pl-3">—</span>
                  ) : (
                    <Input defaultValue={axle.spacing} className="w-32" />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function Step7() {
  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">States & Routing</h2>
        <p className="text-slate-500 text-sm">Define entry dates and routes per state.</p>
      </div>
      
      <div className="space-y-4">
        {/* Texas */}
        <Card className="border border-slate-200 shadow-sm">
          <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between space-y-0">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-600">TX</Badge>
              <CardTitle className="text-base font-semibold">Texas</CardTitle>
            </div>
            <span className="text-sm font-medium text-slate-600">Entry: Origin</span>
          </CardHeader>
          <CardContent className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500">Requested Start Date</label>
              <Input type="date" defaultValue="2026-05-10" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-medium text-slate-500">Requested Route</label>
              <Input defaultValue="I-10 W to El Paso" />
            </div>
          </CardContent>
        </Card>

        {/* California */}
        <Card className="border border-slate-200 shadow-sm">
          <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between space-y-0">
            <div className="flex items-center gap-2">
              <Badge className="bg-amber-500">CA</Badge>
              <CardTitle className="text-base font-semibold">California</CardTitle>
            </div>
            <span className="text-sm font-medium text-slate-600">Entry: May 12, 2026</span>
          </CardHeader>
          <CardContent className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500">Requested Start Date</label>
              <Input type="date" defaultValue="2026-05-12" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-medium text-slate-500">Requested Route</label>
              <Input defaultValue="I-10 W, CA-99 N to Fresno" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Step8() {
  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-xl font-semibold mb-1">Permit Coverage Check</h2>
        <p className="text-slate-500 text-sm">Evaluating trip parameters against active annual permits.</p>
      </div>
      
      <div className="overflow-hidden border border-slate-200 rounded-lg shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-semibold text-slate-900 w-16">State</TableHead>
              <TableHead className="font-semibold text-slate-900">Annual Permit</TableHead>
              <TableHead className="font-semibold text-slate-900">Truck Match</TableHead>
              <TableHead className="font-semibold text-slate-900">Trailer Match</TableHead>
              <TableHead className="font-semibold text-slate-900">Coverage</TableHead>
              <TableHead className="font-semibold text-slate-900 text-right">Action Recommended</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell><Badge variant="outline" className="font-bold">TX</Badge></TableCell>
              <TableCell className="font-medium text-slate-900">TX-ANN-88421</TableCell>
              <TableCell><span className="text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Yes — T-104</span></TableCell>
              <TableCell><span className="text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Yes — RGN-55</span></TableCell>
              <TableCell><StatusBadge status="Covered" color="purple" /></TableCell>
              <TableCell className="text-right text-sm text-slate-600">No new filing</TableCell>
            </TableRow>
            <TableRow className="bg-orange-50/30">
              <TableCell><Badge variant="outline" className="font-bold">CA</Badge></TableCell>
              <TableCell className="font-medium text-slate-900">CA-ANN-44192</TableCell>
              <TableCell><span className="text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Yes — T-104</span></TableCell>
              <TableCell><span className="text-red-600 font-medium flex items-center gap-1 text-xs"><Info className="w-3 h-3" /> No (expects STEP-48)</span></TableCell>
              <TableCell><StatusBadge status="Trailer Mismatch" color="orange" /></TableCell>
              <TableCell className="text-right text-sm font-semibold text-primary">Create RPA filing</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-purple-200 bg-purple-50 shadow-sm">
          <CardContent className="p-4">
            <h4 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Texas is Covered
            </h4>
            <p className="text-sm text-purple-800 mb-3">
              Exact truck T-104 and exact trailer RGN-55 match annual permit TX-ANN-88421. Dimensions and weights are within permit limits.
            </p>
            <Badge variant="outline" className="bg-white border-purple-200 text-purple-700">No duplicate Texas filing will be created.</Badge>
          </CardContent>
        </Card>
        
        <Card className="border-orange-200 bg-orange-50 shadow-sm">
          <CardContent className="p-4">
            <h4 className="font-semibold text-orange-900 mb-2 flex items-center gap-2">
              <Info className="w-4 h-4" /> California Requires Filing
            </h4>
            <p className="text-sm text-orange-800 mb-3">
              California annual permit found, but trailer does not match (expects STEP-48, got RGN-55). New California filing is required.
            </p>
            <Badge variant="outline" className="bg-white border-orange-200 text-orange-700">California RPA filing job will be created after submission.</Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Step9() {
  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in slide-in-from-bottom-4">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckSquare className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Review & Submit</h2>
        <p className="text-slate-500">Please review the trip summary before submitting to the system.</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-900 border-b pb-2">Trip Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Name:</span><span className="font-medium text-right">Houston to Fresno</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Origin:</span><span className="font-medium text-right">Houston TX</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Destination:</span><span className="font-medium text-right">Fresno CA</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Start Date:</span><span className="font-medium text-right">May 10 2026</span></div>
          </div>
        </div>
        
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-900 border-b pb-2">Equipment & Load</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Tractor:</span><span className="font-medium">T-104</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Trailer:</span><span className="font-medium">RGN-55</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Load:</span><span className="font-medium text-right">Komatsu PC490</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Total Weight:</span><span className="font-medium">156,000 lbs</span></div>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-4">Execution Plan</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="font-bold">TX</Badge>
              <span className="font-medium text-slate-700">Texas Permit</span>
            </div>
            <StatusBadge status="Covered by Annual Permit — No RPA job" color="purple" />
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="font-bold">CA</Badge>
              <span className="font-medium text-slate-700">California Permit</span>
            </div>
            <StatusBadge status="Trailer Mismatch — Create RPA job" color="orange" />
          </div>
        </div>
      </div>
    </div>
  );
}
