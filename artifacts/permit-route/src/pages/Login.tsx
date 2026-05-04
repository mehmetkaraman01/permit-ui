import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Map, Truck, ShieldAlert } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLocation("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="mb-8 flex items-center gap-3">
        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center shadow-lg">
          <Map className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">PermitRoute AI</h1>
          <p className="text-slate-500 font-medium">Automated Oversize & Overweight Permit Filing</p>
        </div>
      </div>

      <Card className="w-full max-w-md shadow-xl border-slate-200/60">
        <CardContent className="p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Email</label>
                <Input type="email" placeholder="name@company.com" defaultValue="demo@lonestarheavyhaul.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Password</label>
                <Input type="password" defaultValue="••••••••" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Role</label>
                <Select defaultValue="carrier">
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="carrier">Carrier User</SelectItem>
                    <SelectItem value="admin">Permit Admin</SelectItem>
                    <SelectItem value="system">System Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Button type="submit" className="w-full h-11 text-base font-semibold" data-testid="button-login">
                Login
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="w-full h-11"
                onClick={() => setLocation("/dashboard")}
                data-testid="button-demo-login"
              >
                Enter Demo
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="mt-12 text-center max-w-3xl">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-6">Product Flow</h3>
        <div className="flex flex-wrap justify-center items-center gap-2 md:gap-4 text-slate-600 text-sm font-medium">
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-md shadow-sm border border-slate-100">
            <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">1</span>
            Submit Trip
          </div>
          <div className="text-slate-300">→</div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-md shadow-sm border border-slate-100">
            <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">2</span>
            Check Annual Permits
          </div>
          <div className="text-slate-300">→</div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-md shadow-sm border border-slate-100">
            <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">3</span>
            RPA Files State Permits
          </div>
          <div className="text-slate-300">→</div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-md shadow-sm border border-slate-100">
            <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">4</span>
            Track Status
          </div>
          <div className="text-slate-300">→</div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-md shadow-sm border border-slate-100">
            <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">5</span>
            Download PDFs
          </div>
        </div>
      </div>
    </div>
  );
}
