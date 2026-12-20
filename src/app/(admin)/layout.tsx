"use client";

import { useSidebar } from "@/context/SidebarContext";
import { AccessProvider } from "@/context/AccessContext";
import AccessGate from "@/components/access/AccessGate";
import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";
import Backdrop from "@/layout/Backdrop";
import PageBackground from "@/layout/PageBackground";
import OrganizerAssistant from "@/components/assistant/OrganizerAssistant";
import React from "react";

function AdminShell({ children }: { children: React.ReactNode }) {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();

  // Dynamic class for main content margin based on sidebar state
  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
    ? "lg:ml-[290px]"
    : "lg:ml-[90px]";

  return (
    <div className="min-h-screen xl:flex">
      {/* Page background (fixed, sits behind everything) */}
      <PageBackground />
      {/* Sidebar and Backdrop */}
      <AppSidebar />
      <Backdrop />
      {/* Main Content Area */}
      <div
        className={`flex-1 transition-all  duration-300 ease-in-out ${mainContentMargin}`}
      >
        {/* Header */}
        <AppHeader />
        {/* Page Content (the gate waits for the user's role and keeps team members out of organizer-only pages) */}
        <div className="p-4 mx-auto max-w-(--breakpoint-2xl) md:p-6">
          <AccessGate>{children}</AccessGate>
        </div>
      </div>
      {/* AI assistant (bottom right on every page, organizers only) */}
      <OrganizerAssistant />
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AccessProvider>
      <AdminShell>{children}</AdminShell>
    </AccessProvider>
  );
}
