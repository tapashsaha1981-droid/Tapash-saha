
import React from "react";
import {
  GraduationCap,
  Undo2,
  Redo2,
  CheckCircle2,
  Home,
  BookOpen,
  Users,
  ClipboardList,
  CalendarDays,
  ClipboardCheck,
  LogOut,
  RefreshCw,
  CreditCard,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useData } from "@/lib/store";
import { cn } from "@/lib/utils";

const TOKEN_KEY = "tapash_auth_token";

export const Layout = ({ children }) => {
  const {
    canUndo,
    canRedo,
    doUndo,
    doRedo,
    refresh,
    refreshing,
    refreshError,
  } = useData();

  const loc = useLocation();

  const handleRefresh = async () => {
    if (refreshing) return;

    try {
      const result = await refresh();

      if (result?.success) {
        toast.success("All data refreshed successfully.");
      }
    } catch (error) {
      toast.error(
        error?.message || "Refresh failed. Please try again."
      );
    }
  };

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to log out?"
    );

    if (!confirmed) return;

    localStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event("tapash-auth-expired"));
  };

  const nav = [
    {
      to: "/",
      label: "Dashboard",
      icon: Home,
      testid: "nav-dashboard",
      emoji: "🏠",
    },
    {
      to: "/batches",
      label: "Batches",
      icon: BookOpen,
      testid: "nav-batches",
      emoji: "📚",
    },
    {
      to: "/students",
      label: "Students",
      icon: Users,
      testid: "nav-students",
      emoji: "👩‍🏫",
    },
    {
      to: "/overview",
      label: "Overview",
      icon: ClipboardList,
      testid: "nav-overview",
      emoji: "📋",
    },
    {
      to: "/attendance",
      label: "Attendance",
      icon: ClipboardCheck,
      testid: "nav-attendance",
      emoji: "✅",
    },
    {
      to: "/calendar",
      label: "Calendar",
      icon: CalendarDays,
      testid: "nav-calendar",
      emoji: "📅",
    },
    {
      to: "/razorpay-payments",
      label: "Razorpay",
      icon: CreditCard,
      testid: "nav-razorpay-payments",
      emoji: "💳",
    },
  ];

  return (
    <div className="min-h-screen pb-24">

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">

          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shrink-0">
            <GraduationCap
              className="text-white"
              size={22}
              strokeWidth={2.5}
            />
          </div>

          <h1
            className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900"
            data-testid="app-title"
          >
            TAPASH SIR
          </h1>

          <span
            className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-3 py-1 text-xs font-semibold"
            data-testid="license-pill"
          >
            <CheckCircle2 size={14} />
            Licensed
          </span>

          <div className="ml-auto flex items-center gap-2">

            {/* Undo */}
            <button
              data-testid="undo-btn"
              onClick={doUndo}
              disabled={!canUndo}
              className="btn-press h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center disabled:opacity-40 hover:bg-slate-50"
              aria-label="Undo"
            >
              <Undo2 size={18} />
            </button>

            {/* Redo */}
            <button
              data-testid="redo-btn"
              onClick={doRedo}
              disabled={!canRedo}
              className="btn-press h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center disabled:opacity-40 hover:bg-slate-50"
              aria-label="Redo"
            >
              <Redo2 size={18} />
            </button>

            {/* Refresh */}
            <button
              data-testid="refresh-btn"
              onClick={handleRefresh}
              disabled={refreshing}
              className="btn-press h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center disabled:opacity-40 hover:bg-slate-50"
              aria-label={refreshing ? "Refreshing" : "Refresh data"}
              title={refreshing ? "Refreshing..." : "Refresh data"}
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>

            {/* Logout */}
            <button
              data-testid="logout-btn"
              onClick={handleLogout}
              className="btn-press h-10 px-3 sm:px-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center gap-2 font-semibold hover:bg-rose-100"
              aria-label="Logout"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>

          </div>
        </div>
      </header>

      {/* Refresh error notice */}
      {refreshError && (
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 pt-4"
          role="alert"
          aria-live="assertive"
        >
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-start gap-2 flex-1">
              <AlertCircle
                size={20}
                className="text-rose-600 shrink-0 mt-0.5"
              />
              <p className="text-sm font-medium text-rose-800">
                {refreshError}
              </p>
            </div>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="shrink-0 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {refreshing ? "Retrying..." : "Retry Refresh"}
            </button>
          </div>
        </div>
      )}

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/90 backdrop-blur-md border-t border-slate-200/60">
        <div className="max-w-3xl mx-auto grid grid-cols-7 px-1 sm:px-2 py-2">
          {nav.map((n) => {
            const active = loc.pathname === n.to;

            return (
              <NavLink
                key={n.to}
                to={n.to}
                data-testid={n.testid}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-2 rounded-2xl mx-1 btn-press",
                  active
                    ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                <span
                  className="text-lg leading-none"
                  aria-hidden
                >
                  {n.emoji}
                </span>

                <span
                  className={cn(
                    "text-[10px] sm:text-[11px] font-semibold",
                    active
                      ? "text-white"
                      : "text-slate-700"
                  )}
                >
                  {n.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>

    </div>
  );
};
