import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

const Dashboard = lazy(() => import("@/pages/Dashboard"));
const SectionPage = lazy(() => import("@/pages/SectionPage"));
const PartnershipsPage = lazy(() => import("@/pages/PartnershipsPage"));
const RisksPage = lazy(() => import("@/pages/RisksPage"));
const EvidencePage = lazy(() => import("@/pages/EvidencePage"));
const ReportsPage = lazy(() => import("@/pages/ReportsPage"));
const PrincipalDataPage = lazy(() => import("@/pages/PrincipalDataPage"));

function RouteLoading() {
  return (
    <div className="min-h-screen grid place-items-center bg-background text-foreground" dir="rtl">
      <p className="text-sm text-muted-foreground">جاري تحميل الصفحة...</p>
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/login"} component={Login} />
        <Route path={"/dashboard"} component={Dashboard} />
        <Route path={"/section/:sectionName"} component={SectionPage} />
        <Route path={"/partnerships"} component={PartnershipsPage} />
        <Route path={"/risks"} component={RisksPage} />
        <Route path={"/evidence"} component={EvidencePage} />
        <Route path={"/reports"} component={ReportsPage} />
        <Route path={"/principal-data"} component={PrincipalDataPage} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
