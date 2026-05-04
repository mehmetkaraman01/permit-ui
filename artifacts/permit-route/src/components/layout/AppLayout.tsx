import { useState } from "react";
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
  X, 
  PlusCircle, 
  Files, 
  Route, 
  ShieldAlert 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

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

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <nav className="space-y-1 mt-4 flex-1">
      {navItems.map((item) => {
        const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href) && item.href !== "/trips/new" && item.href !== "/trips");
        const exactActive = location === item.href;
        
        // Special case for trips list vs trip detail vs new trip
        const isActuallyActive = item.href === "/trips" 
          ? location === "/trips" || (location.startsWith("/trips/") && location !== "/trips/new") 
          : item.href === "/trips/new"
          ? location === "/trips/new"
          : isActive;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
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
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <Map className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold tracking-tight text-lg">PermitRoute AI</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <NavLinks />
        </div>
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white text-sm font-medium">
              MC
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-white">Michael Carter</p>
              <p className="text-xs text-slate-400">Carrier User</p>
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
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
