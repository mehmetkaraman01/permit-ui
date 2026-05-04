import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Save, CheckCircle2, Lock, Globe, KeyRound, Mail, Settings as SettingsIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("portals");

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your configuration has been updated successfully.",
    });
  };

  const handleTest = (service: string) => {
    toast({
      title: "Connection Successful",
      description: `Successfully connected to ${service}.`,
      className: "bg-emerald-50 border-emerald-200 text-emerald-900",
    });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">System Settings</h1>
        <p className="text-slate-500">Configure integrations, credentials, and global rules.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-64 shrink-0">
          <div className="bg-white border border-slate-200 rounded-lg p-1 flex flex-col gap-1">
            <button 
              onClick={() => setActiveTab("portals")}
              className={`text-left px-4 py-2.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'portals' ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <Globe className="w-4 h-4" /> State Portals
            </button>
            <button 
              onClick={() => setActiveTab("api")}
              className={`text-left px-4 py-2.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'api' ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <KeyRound className="w-4 h-4" /> API Keys
            </button>
            <button 
              onClick={() => setActiveTab("rpa")}
              className={`text-left px-4 py-2.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'rpa' ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <SettingsIcon className="w-4 h-4" /> RPA Engine
            </button>
          </div>
        </div>

        <div className="flex-1">
          {activeTab === "portals" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-lg">Texas TxPROS Credentials</CardTitle>
                      <CardDescription>Login details used by the RPA bot for Texas filings.</CardDescription>
                    </div>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Connected
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Username</label>
                      <Input defaultValue="auto-bot@lonestarheavyhaul.com" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Password</label>
                      <div className="relative">
                        <Input type="password" defaultValue="••••••••••••" />
                        <Lock className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-xs text-slate-500">Last verified: Today, 08:30 AM</span>
                    <Button variant="secondary" size="sm" onClick={() => handleTest("TxPROS Portal")}>Test Login</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-lg">California STARS Credentials</CardTitle>
                      <CardDescription>Login details used by the RPA bot for California filings.</CardDescription>
                    </div>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Connected
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Username</label>
                      <Input defaultValue="ca-bot@lonestarheavyhaul.com" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Password</label>
                      <div className="relative">
                        <Input type="password" defaultValue="••••••••••••" />
                        <Lock className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-xs text-slate-500">Last verified: Today, 08:32 AM</span>
                    <Button variant="secondary" size="sm" onClick={() => handleTest("STARS Portal")}>Test Login</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "api" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">OpenAI API</CardTitle>
                  <CardDescription>Used for AI Route Analysis and document extraction.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">API Key</label>
                    <div className="relative">
                      <Input type="password" defaultValue="sk-proj-••••••••••••••••••••••••••••••" />
                      <Lock className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => handleTest("OpenAI API")}>Test Connection</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Google Maps API</CardTitle>
                  <CardDescription>Used for route visualization and distance calculations.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">API Key</label>
                    <div className="relative">
                      <Input type="password" defaultValue="AIzaSy••••••••••••••••••••••••••••••" />
                      <Lock className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "rpa" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Bot Execution Rules</CardTitle>
                  <CardDescription>Global limits and retry policies for the RPA worker farm.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Max Concurrent Jobs</label>
                      <Input type="number" defaultValue="5" />
                      <p className="text-xs text-slate-500">Maximum number of browser instances running simultaneously.</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Job Timeout (minutes)</label>
                      <Input type="number" defaultValue="15" />
                      <p className="text-xs text-slate-500">Kill job if state portal does not respond.</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Max Retries on Failure</label>
                      <Input type="number" defaultValue="3" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Admin Approval Required</label>
                      <select className="flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                        <option>Always require manual review before submit</option>
                        <option>Auto-submit if confidence exceeds 95%</option>
                        <option>Never auto-submit</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button onClick={handleSave} className="gap-2" data-testid="button-save-settings">
              <Save className="w-4 h-4" /> Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
