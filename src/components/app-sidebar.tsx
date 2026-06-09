
"use client";

import {
  LayoutDashboard,
  Users,
  Database,
  CloudLightning,
  HardDrive,
  MessageSquare,
  Cpu,
  ShieldAlert,
  ChevronRight,
  Terminal,
  LogIn,
  Store,
  Package,
  ShoppingBag,
  Wallet,
  Bell,
  Gavel,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";

const modules = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "Identity", icon: Users, href: "/identity" },
  { name: "Negotiation", icon: Gavel, href: "/bidding" },
  { name: "Power Buy", icon: Zap, href: "/power-buy" },
  { name: "Notifications", icon: Bell, href: "/notifications" },
  { name: "Wallet", icon: Wallet, href: "/wallet" },
  { name: "Shops", icon: Store, href: "/shops" },
  { name: "Inventory", icon: Package, href: "/products" },
  { name: "Orders", icon: ShoppingBag, href: "/orders" },
  { name: "Firestore Explorer", icon: Database, href: "/repository" },
  { name: "Cloud Functions", icon: CloudLightning, href: "/functions" },
  { name: "Storage Navigator", icon: HardDrive, href: "/storage" },
  { name: "Messaging Hub", icon: MessageSquare, href: "/messaging" },
];

const tools = [
  { name: "AI Architect", icon: Cpu, href: "/architect" },
  { name: "Error Console", icon: ShieldAlert, href: "/errors" },
  { name: "Login Hub", icon: LogIn, href: "/login" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Terminal className="text-primary-foreground w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-headline font-bold text-lg leading-none tracking-tight">AAVAM</span>
            <span className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Engine Room</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 py-2">CORE MODULES</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {modules.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    className={`px-4 py-2 transition-all ${
                      pathname === item.href ? "bg-sidebar-accent text-primary" : ""
                    }`}
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="px-4 py-2">TECHNICAL TOOLS</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {tools.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    className={`px-4 py-2 transition-all ${
                      pathname === item.href ? "bg-sidebar-accent text-primary" : ""
                    }`}
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold">
            AD
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold">Admin Engine</span>
            <span className="text-[10px] text-muted-foreground">Production Mode</span>
          </div>
          <ChevronRight className="ml-auto w-4 h-4 text-muted-foreground" />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
