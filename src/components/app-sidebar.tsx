import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  Code2,
  History,
  Info,
  TrendingUp,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { useAnalysisStore } from "@/store/analysis-store";
function RadarLogo() {
  return (
    <div className="relative size-8 shrink-0">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-full">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" className="text-orange-500/30" />
        <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1" strokeDasharray="1 3" className="text-orange-500/50" />
        <path d="M12 2C6.477 2 2 6.477 2 12" stroke="url(#logo-grad)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M12 12L18 6M18 6H14M18 6V10" stroke="#F38020" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <defs>
          <linearGradient id="logo-grad" x1="2" y1="2" x2="12" y2="12" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F38020" />
            <stop offset="1" stopColor="#E55A1B" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
export function AppSidebar(): JSX.Element {
  const location = useLocation();
  const setCodeExportOpen = useAnalysisStore(s => s.setCodeExportOpen);
  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-3 px-2 py-4">
          <RadarLogo />
          <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
            <span className="font-display font-bold text-sm tracking-tight">RadarCausal</span>
            <span className="text-[10px] text-muted-foreground font-mono">v1.1.0-beta</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Analysis</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={location.pathname === "/"} tooltip="Inference Engine">
                <Link to="/">
                  <BarChart3 />
                  <span>Inference Engine</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={location.pathname === "/history"} tooltip="Event History">
                <Link to="/history">
                  <History />
                  <span>Event History</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Resources</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={location.pathname === "/methodology"} tooltip="Methodology">
                <Link to="/methodology">
                  <BookOpen />
                  <span>Methodology</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Export Code" onClick={() => setCodeExportOpen(true)}>
                <Code2 />
                <span>Python Export</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={location.pathname === "/about"} tooltip="About Engine">
              <Link to="/about">
                <Info />
                <span>About Engine</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="px-3 py-4 group-data-[collapsible=icon]:hidden">
          <div className="rounded-xl bg-orange-500/5 border border-orange-500/10 p-3 flex items-start gap-2">
            <TrendingUp className="size-3 text-orange-500 mt-0.5" />
            <p className="text-[10px] text-muted-foreground leading-tight">
              Using Synthetic Control Method (SCM) v2.4
            </p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}