import { useState, useRef, useEffect } from "react";
import emailjs from "@emailjs/browser";
import { toJpeg } from "html-to-image";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Map,
  FileText,
  Truck,
  Building2,
  Cpu,
  Settings,
  Menu,
  PlusCircle,
  Files,
  Route,
  ShieldAlert,
  Bell,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Info,
  CheckCheck,
  MessageSquare,
  Camera,
  ChevronDown,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/data/fakeData";
import { useToast } from "@/hooks/use-toast";

interface AppLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/trips/new", label: "New Trip", icon: PlusCircle },
  { href: "/trips", label: "Trips", icon: Map },
  { href: "/annual-permits", label: "Annual Permits", icon: FileText },
  { href: "/equipment", label: "Equipment", icon: Truck },
  { href: "/company", label: "Company Profile", icon: Building2 },
  { href: "/rpa-jobs", label: "RPA Jobs", icon: Cpu },
  { href: "/documents", label: "Documents", icon: Files },
  { href: "/ai-route", label: "AI Route Analysis", icon: Route },
  { href: "/admin", label: "Admin Dashboard", icon: ShieldAlert },
  { href: "/settings", label: "Settings", icon: Settings },
];

function NotificationIcon({ type }: { type: string }) {
  if (type === "error") return <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />;
  if (type === "warning") return <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />;
  if (type === "success") return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />;
  return <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />;
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const notifications = useStore((s) => s.notifications);
  const markNotificationRead = useStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useStore((s) => s.markAllNotificationsRead);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const hasUnread = unreadCount > 0;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        panelRef.current && !panelRef.current.contains(e.target as Node) &&
        buttonRef.current && !buttonRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function handleNotificationClick(id: string, link?: string) {
    markNotificationRead(id);
    if (link) setLocation(link);
    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none"
      >
        <Bell className="w-5 h-5" />
        {hasUnread && (
          <>
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white leading-none z-10">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
            <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-red-500 animate-ping opacity-60" />
          </>
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          className="absolute left-full top-0 ml-3 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden"
          style={{ minWidth: "20rem" }}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
            <span className="text-sm font-semibold text-slate-800">
              Notifications
              {hasUnread && (
                <span className="ml-2 inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                  {unreadCount} new
                </span>
              )}
            </span>
            {hasUnread && (
              <button
                onClick={markAllNotificationsRead}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
            {notifications.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-400">No notifications</div>
            )}
            {notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => handleNotificationClick(n.id, n.link)}
                className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-slate-50 ${!n.read ? "bg-blue-50/60" : "bg-white"}`}
              >
                <NotificationIcon type={n.type} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-semibold truncate ${!n.read ? "text-slate-900" : "text-slate-600"}`}>{n.title}</p>
                    {!n.read && <span className="shrink-0 w-2 h-2 rounded-full bg-blue-500" />}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">{n.timestamp}</p>
                </div>
              </button>
            ))}
          </div>

          {notifications.length > 0 && (
            <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50 text-center">
              <button
                onClick={() => { setLocation("/rpa-jobs"); setOpen(false); }}
                className="text-xs text-primary font-medium hover:underline"
              >
                View all RPA jobs →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

async function uploadToImgbb(dataUrl: string): Promise<string | null> {
  const apiKey = import.meta.env.VITE_IMGBB_API_KEY;
  if (!apiKey) return null;
  try {
    const base64 = dataUrl.split(",")[1];
    const params = new URLSearchParams();
    params.append("key", apiKey);
    params.append("image", base64);
    const res = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: params,
    });
    const data = await res.json();
    return data?.data?.url ?? null;
  } catch {
    return null;
  }
}

function SupportFormModal({
  open,
  onClose,
  screenshotDataUrl,
  screenshotLoading,
}: {
  open: boolean;
  onClose: () => void;
  screenshotDataUrl: string | null;
  screenshotLoading: boolean;
}) {
  const { toast } = useToast();
  const [location] = useLocation();
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSend() {
    if (!category || !message.trim()) return;
    setSubmitting(true);
    try {
      // Upload screenshot to ImgBB to get a public HTTPS URL
      let screenshotUrl: string | null = null;
      if (screenshotDataUrl) {
        screenshotUrl = await uploadToImgbb(screenshotDataUrl);
      }

      // Append screenshot URL directly into the message body so it appears
      // in the email regardless of how the EmailJS template is configured
      const fullMessage = screenshotUrl
        ? `${message}\n\nScreenshot: ${screenshotUrl}`
        : message;

      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          category,
          message: fullMessage,
          page: location || "/dashboard",
          timestamp: new Date().toLocaleString(),
          screenshot_url: screenshotUrl ?? "No screenshot",
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );
      onClose();
      setCategory("");
      setMessage("");
      toast({
        title: "Support form submitted",
        description: "Feedback sent to edwardrawsone@gmail.com",
        duration: 4000,
      });
    } catch (err) {
      console.error("[emailjs] send error:", JSON.stringify(err), err);
      toast({
        title: "Failed to send",
        description: "Could not submit the form. Please try again.",
        variant: "destructive",
        duration: 4000,
      });
    } finally {
      setSubmitting(false);
    }
  }

  const currentPage = location || "/dashboard";
  const timestamp = new Date().toLocaleString();
  const hasImgbb = !!import.meta.env.VITE_IMGBB_API_KEY;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            Submit Support Form
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Category *</label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Bug Report">Bug Report</SelectItem>
                <SelectItem value="Suggestion">Suggestion</SelectItem>
                <SelectItem value="Feature Request">Feature Request</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Feedback *</label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what you found or what you want to improve…"
              rows={4}
              className="resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Screenshot</label>
            {screenshotLoading ? (
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 bg-slate-50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center shrink-0 animate-pulse">
                  <Camera className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600">Capturing screenshot…</p>
                  <p className="text-xs text-slate-400">Please wait</p>
                </div>
              </div>
            ) : screenshotDataUrl ? (
              <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                <img src={screenshotDataUrl} alt="Screenshot preview" className="w-full object-cover max-h-40" />
                <p className="text-xs px-3 py-1.5 border-t border-slate-100 flex items-center gap-1.5">
                  {hasImgbb ? (
                    <span className="text-emerald-600">Will be uploaded and embedded in the email</span>
                  ) : (
                    <span className="text-amber-600">Add VITE_IMGBB_API_KEY secret for email embedding</span>
                  )}
                </p>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 bg-slate-50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600">Screenshot captured automatically</p>
                  <p className="text-xs text-slate-400">Current view will be included on submit</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-50 rounded-lg p-3 space-y-1.5 text-xs text-slate-500 border border-slate-100">
            <div className="flex justify-between">
              <span className="font-medium text-slate-600">Current Page:</span>
              <span className="font-mono">{currentPage}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-slate-600">Timestamp:</span>
              <span className="font-mono">{timestamp}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-slate-600">Recipient:</span>
              <span>edwardrawsone@gmail.com</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button
            onClick={handleSend}
            disabled={!category || !message.trim() || submitting || screenshotLoading}
            className="gap-2"
          >
            {screenshotLoading ? "Capturing screenshot…" : submitting ? "Uploading & sending…" : "Send Feedback"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SupportButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none"
      title="Submit Support Form"
    >
      <MessageSquare className="w-5 h-5" />
    </button>
  );
}

// ─── Company Switcher ─────────────────────────────────────────────────────────

function CompanySwitcher() {
  const companies = useStore((s) => s.companies);
  const selectedCompanyId = useStore((s) => s.selectedCompanyId);
  const setSelectedCompany = useStore((s) => s.setSelectedCompany);
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = companies.find((c) => c.id === selectedCompanyId) ?? companies[0];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const initials = selected.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="px-3 pb-2 border-b border-slate-800" ref={ref}>
      <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1.5 px-1">Active Company</p>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-800 transition-colors text-left group"
      >
        <div className="w-7 h-7 rounded bg-primary/20 border border-primary/40 flex items-center justify-center text-primary text-xs font-bold shrink-0">
          {initials}
        </div>
        <span className="flex-1 text-xs font-medium text-slate-200 leading-tight line-clamp-1">{selected.name}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-1 bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-xl z-50">
          {companies.map((c) => {
            const ci = c.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
            const isActive = c.id === selectedCompanyId;
            return (
              <button
                key={c.id}
                onClick={() => {
                  if (c.id !== selectedCompanyId) {
                    setSelectedCompany(c.id);
                    toast({ title: "Company Switched", description: `Now viewing ${c.name}` });
                  }
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                  isActive ? "bg-primary/10 text-primary" : "text-slate-300 hover:bg-slate-700"
                }`}
              >
                <div className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold shrink-0 ${
                  isActive ? "bg-primary/20 text-primary" : "bg-slate-700 text-slate-400"
                }`}>
                  {ci}
                </div>
                <span className="flex-1 text-xs font-medium leading-tight">{c.name}</span>
                {isActive && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string | null>(null);
  const [screenshotLoading, setScreenshotLoading] = useState(false);

  function handleOpenSupport() {
    setScreenshotDataUrl(null);
    setScreenshotLoading(true);
    toJpeg(document.body, {
      quality: 0.65,
      pixelRatio: 0.5,
      skipFonts: true,
      filter: (node) => node.nodeName !== "IFRAME",
    })
      .then((dataUrl) => setScreenshotDataUrl(dataUrl))
      .catch(() => setScreenshotDataUrl(null))
      .finally(() => {
        setScreenshotLoading(false);
        setSupportOpen(true);
      });
  }

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <nav className="space-y-1 mt-4 flex-1">
      {navItems.map((item) => {
        const isActive =
          location === item.href ||
          (item.href !== "/dashboard" &&
            location.startsWith(item.href) &&
            item.href !== "/trips/new" &&
            item.href !== "/trips");

        const isActuallyActive =
          item.href === "/trips"
            ? location === "/trips" || (location.startsWith("/trips/") && location !== "/trips/new")
            : item.href === "/trips/new"
            ? location === "/trips/new"
            : isActive;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            className={`flex items-center px-4 py-2.5 text-sm font-medium transition-colors ${
              isActuallyActive
                ? "bg-primary/10 text-primary border-r-2 border-primary"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <item.icon className={`mr-3 h-5 w-5 ${isActuallyActive ? "text-primary" : "text-slate-400"}`} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800">
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <Map className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold tracking-tight text-lg">PermitRoute AI</span>
          </div>
          <div className="flex items-center gap-1">
            <NotificationBell />
            <SupportButton onClick={handleOpenSupport} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <NavLinks />
        </div>
        <CompanySwitcher />
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary text-sm font-bold">
              MK
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-white">Mehmet Karaman</p>
              <p className="text-xs text-slate-400">Carrier Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Topbar & Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="md:hidden h-16 flex items-center justify-between px-4 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <Map className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold tracking-tight">PermitRoute AI</span>
          </div>
          <div className="flex items-center gap-1">
            <SupportButton onClick={handleOpenSupport} />
            <NotificationBell />
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-slate-300 hover:text-white">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 bg-slate-900 border-r-slate-800 p-0">
                <div className="h-16 flex items-center px-6 border-b border-slate-800">
                  <span className="text-white font-bold tracking-tight text-lg">PermitRoute AI</span>
                </div>
                <div className="overflow-y-auto">
                  <NavLinks onClick={() => setIsMobileMenuOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>

      <SupportFormModal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        screenshotDataUrl={screenshotDataUrl}
        screenshotLoading={screenshotLoading}
      />
    </div>
  );
}
