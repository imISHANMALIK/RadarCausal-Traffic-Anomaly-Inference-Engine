import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  Code2,
  ShieldAlert,
  History,
  Info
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
export function AppSidebar(): JSX.Element {
  const location = useLocation();
  const setCodeExportOpen = useAnalysisStore(s => s.setCodeExportOpen);
  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-3 px-2 py-4">
          <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#F38020] to-[#E55A1B] text-white shadow-lg">
            <ShieldAlert className="size-5" />
          </div>
          <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
            <span className="font-display font-bold text-sm tracking-tight">RadarCausal</span>
            <span className="text-[10px] text-muted-foreground font-mono">v1.0.4-alpha</span>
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
              <SidebarMenuButton tooltip="History">
                <History />
                <span>Event History</span>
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
            <SidebarMenuButton tooltip="About">
              <Info />
              <span>About Engine</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="px-3 py-4 group-data-[collapsible=icon]:hidden">
          <div className="rounded-lg bg-secondary/50 p-3 text-xs">
            <p className="text-muted-foreground font-medium leading-relaxed">
              Powered by Cloudflare Radar Data
            </p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}