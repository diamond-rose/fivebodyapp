import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageProvider } from "@/components/language-provider";
import { LanguageToggle } from "@/components/language-toggle";
import { CustomerProvider } from "@/components/customer-provider";
import { AdminProvider } from "@/components/admin-provider";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import PillarDetail from "@/pages/pillar-detail";
import DailyRitual from "@/pages/daily-ritual";
import Journal from "@/pages/journal";
import Sessions from "@/pages/sessions";
import Assessment from "@/pages/assessment";
import Profile from "@/pages/profile";
import QA from "@/pages/qa";
import Chat from "@/pages/chat";
import Retreats from "@/pages/retreats";
import OfferingDetail from "@/pages/offering-detail";
import Academy from "@/pages/academy";
import AcademyApply from "@/pages/academy-apply";
import SessionLibrary from "@/pages/session-library";
import ProgressUploads from "@/pages/progress-uploads";

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/pillar/:id" component={PillarDetail} />
      <Route path="/ritual" component={DailyRitual} />
      <Route path="/journal" component={Journal} />
      <Route path="/sessions" component={Sessions} />
      <Route path="/assessment" component={Assessment} />
      <Route path="/profile" component={Profile} />
      <Route path="/qa" component={QA} />
      <Route path="/chat" component={Chat} />
      <Route path="/retreats" component={Retreats} />
      <Route path="/retreats/:slug" component={OfferingDetail} />
      <Route path="/academy" component={Academy} />
      <Route path="/academy/apply" component={AcademyApply} />
      <Route path="/session-library" component={SessionLibrary} />
      <Route path="/progress-uploads" component={ProgressUploads} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <CustomerProvider>
        <AdminProvider>
        <ThemeProvider>
          <TooltipProvider>
            <Router hook={useHashLocation}>
              <SidebarProvider style={style as React.CSSProperties}>
                <div className="flex h-screen w-full">
                  <AppSidebar />
                  <div className="flex flex-col flex-1 min-w-0">
                    <header className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border shrink-0">
                      <SidebarTrigger data-testid="button-sidebar-toggle" />
                      <div className="flex items-center gap-1">
                        <LanguageToggle />
                        <ThemeToggle />
                      </div>
                    </header>
                    <main className="flex-1 overflow-y-auto">
                      <AppRouter />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </Router>
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
        </AdminProvider>
        </CustomerProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
