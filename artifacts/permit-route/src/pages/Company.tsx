import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, Edit2, Building2, MapPin, Phone, Mail, FileText, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useStore } from "@/data/fakeData";

export default function Company() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const companies = useStore((s) => s.companies);
  const selectedCompanyId = useStore((s) => s.selectedCompanyId);
  const company = companies.find((c) => c.id === selectedCompanyId) ?? companies[0];

  const handleSave = () => {
    setIsEditing(false);
    toast({
      title: "Profile Updated",
      description: "Company details have been saved successfully.",
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Company Profile</h1>
          <p className="text-slate-500">Manage your organization's official details and credentials.</p>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
              <Button onClick={handleSave} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
                <Save className="w-4 h-4" /> Save Changes
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)} className="gap-2">
              <Edit2 className="w-4 h-4" /> Edit Profile
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-slate-800">
              <Building2 className="w-5 h-5 text-slate-500" />
              General Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Company Name</label>
              <Input key={company.id + "-name"} defaultValue={company.name} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400" /> Address
              </label>
              <Input key={company.id + "-addr"} defaultValue={company.address} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">City</label>
                <Input key={company.id + "-city"} defaultValue={company.city} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">State</label>
                  <Input key={company.id + "-state"} defaultValue={company.state} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Zip</label>
                  <Input key={company.id + "-zip"} defaultValue={company.zip} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" /> Phone
                </label>
                <Input key={company.id + "-phone"} defaultValue={company.phone} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" /> Email
                </label>
                <Input key={company.id + "-email"} defaultValue={company.email} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-800">
                <FileText className="w-5 h-5 text-slate-500" />
                Federal & State IDs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">USDOT</label>
                  <Input key={company.id + "-dot"} defaultValue={company.dot} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">MC Number</label>
                  <Input key={company.id + "-mc"} defaultValue={company.mc} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">FEID (EIN)</label>
                <Input key={company.id + "-feid"} defaultValue={company.feid} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">TX Portal ID</label>
                  <Input key={company.id + "-tx"} defaultValue={company.txId} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">CA STARS ID</label>
                  <Input key={company.id + "-ca"} defaultValue={company.caId} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-200">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-800">
                <ShieldCheck className="w-5 h-5 text-slate-500" />
                Insurance Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Provider</label>
                <Input key={company.id + "-ins"} defaultValue={company.insurance} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Policy Number</label>
                  <Input key={company.id + "-pol"} defaultValue={company.policy} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Expiration Date</label>
                  <Input key={company.id + "-exp"} defaultValue={company.policyExpiry} disabled={!isEditing} className={!isEditing ? "bg-slate-50" : ""} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
