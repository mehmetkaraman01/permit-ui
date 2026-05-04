import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AppLayout } from "@/components/layout/AppLayout";

import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Trips from "@/pages/Trips";
import NewTrip from "@/pages/NewTrip";
import TripDetail from "@/pages/TripDetail";
import AnnualPermits from "@/pages/AnnualPermits";
import Equipment from "@/pages/Equipment";
import Company from "@/pages/Company";
import RpaJobs from "@/pages/RpaJobs";
import RpaJobMonitor from "@/pages/RpaJobMonitor";
import Documents from "@/pages/Documents";
import AiRoute from "@/pages/AiRoute";
import AdminDashboard from "@/pages/AdminDashboard";
import Settings from "@/pages/Settings";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      
      <Route>
        <AppLayout>
          <Switch>
            <Route path="/dashboard" component={Dashboard} />
            <Route path="/trips" component={Trips} />
            <Route path="/trips/new" component={NewTrip} />
            <Route path="/trips/:id" component={TripDetail} />
            <Route path="/annual-permits" component={AnnualPermits} />
            <Route path="/equipment" component={Equipment} />
            <Route path="/company" component={Company} />
            <Route path="/rpa-jobs" component={RpaJobs} />
            <Route path="/rpa-jobs/:id" component={RpaJobMonitor} />
            <Route path="/documents" component={Documents} />
            <Route path="/ai-route" component={AiRoute} />
            <Route path="/admin" component={AdminDashboard} />
            <Route path="/settings" component={Settings} />
            <Route component={NotFound} />
          </Switch>
        </AppLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
