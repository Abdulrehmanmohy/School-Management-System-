import React, { useState } from 'react';
import {
  BadgeCheck,
  Bus,
  Calendar,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Search,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import type { ScreenId, UserRole } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface NavItem {
  id: ScreenId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'fees', label: 'Fee & Annual Fund', icon: Wallet },
  { id: 'staff', label: 'Staff & Salaries', icon: BadgeCheck, adminOnly: true },
  { id: 'transport', label: 'Transport & Routes', icon: Bus },
  { id: 'notices', label: 'Notices & Events', icon: Megaphone },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { screen, navigate, session, switchRole, signOut, globalSearch, setGlobalSearch } = useSchool();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const activeSession = session ?? {
    role: 'admin' as UserRole,
    name: 'Dr. Tariq Mehmood',
    title: 'Principal',
    initials: 'TM',
    email: 'principal@school.edu',
  };

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || activeSession.role === 'admin'
  );

  const roleBadgeLabel =
    activeSession.role === 'admin'
      ? 'Admin / Principal'
      : activeSession.role === 'clerk'
      ? 'Reception / Clerk'
      : 'Teacher View';

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && screen !== 'students' && screen !== 'fees' && globalSearch.trim()) {
      navigate('students');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-background text-on-background">
      {/* Left Royal Blue Sidebar Navigation */}
      <aside className="w-full lg:w-[264px] lg:min-h-screen shrink-0 bg-deep-royal-blue text-on-primary flex flex-col justify-between p-gutter-lg gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-gutter-sm px-gutter-xs">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="flex items-center gap-gutter-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary rounded-md"
            >
              <div
                className="w-10 h-10 rounded-md bg-surface/15 border border-on-primary/25 flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <GraduationCap className="w-[22px] h-[22px] text-on-primary" />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-on-primary leading-tight">
                  School Management
                </span>
                <span className="font-body text-body-sm text-on-primary/75">
                  {activeSession.role === 'admin' ? 'Admin Portal' : 'Reception Portal'}
                </span>
              </div>
            </button>
          </div>

          {/* Primary Navigation */}
          <nav
            aria-label="Main navigation"
            className="flex flex-row lg:flex-col gap-gutter-xs overflow-x-auto lg:overflow-visible pb-1 lg:pb-0"
          >
            {visibleNavItems.map((item) => {
              const isActive = screen === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-gutter-md px-gutter-md py-2.5 rounded-md font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change text-left ${
                    isActive
                      ? 'bg-surface/15 text-on-primary border border-on-primary/20'
                      : 'text-on-primary/80 hover:bg-surface/10 hover:text-on-primary border border-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="hidden lg:block pt-gutter-sm mt-gutter-xs border-t border-on-primary/15">
              <button
                type="button"
                onClick={() => navigate('attendance')}
                className="w-full flex items-center gap-gutter-md px-gutter-md py-2.5 rounded-md text-on-primary/80 hover:bg-surface/10 hover:text-on-primary border border-transparent font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change text-left"
              >
                <ClipboardCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Teacher Attendance</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Signed-in Principal / Staff Footer */}
        <div className="pt-gutter-md border-t border-on-primary/20 flex items-center justify-between gap-gutter-sm px-gutter-xs">
          <div className="flex items-center gap-gutter-md min-w-0">
            <div className="w-9 h-9 rounded-full bg-surface/15 border border-on-primary/25 flex items-center justify-center shrink-0">
              <span className="font-label text-label-md text-on-primary">{activeSession.initials}</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md text-on-primary truncate">
                {activeSession.name}
              </span>
              <span className="font-body text-body-sm text-on-primary/75 truncate">
                {activeSession.title}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={signOut}
            title="Sign out"
            aria-label="Sign out"
            className="w-8 h-8 rounded-md text-on-primary/75 hover:text-on-primary hover:bg-surface/15 flex items-center justify-center shrink-0 transition-colors duration-state-change ease-state-change"
          >
            <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="w-full bg-surface border-b border-outline-variant/80 px-gutter-lg lg:px-gutter-xl py-gutter-md flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
          {/* Global Search Bar */}
          <div className="relative w-full md:max-w-md flex items-center">
            <Search
              aria-hidden="true"
              className="w-5 h-5 text-on-surface-variant absolute left-3.5 pointer-events-none"
            />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              aria-label="Search student by name, roll no, or class"
              placeholder="Search student by name, roll no, or class..."
              className="w-full pl-10 pr-4 py-2.5 rounded-md border border-outline-variant bg-surface-container-low text-on-surface font-body text-body-md placeholder:text-on-surface-variant/70 focus:bg-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change ease-state-change"
            />
          </div>

          {/* Install PWA, Date & Role Switcher Badge */}
          <div className="flex items-center flex-wrap gap-gutter-sm md:gap-gutter-md">
            <PWAInstallButton />

            <div className="inline-flex items-center gap-gutter-sm px-3 py-1.5 rounded-md bg-surface-container text-on-surface-variant">
              <Calendar className="w-[18px] h-[18px] text-on-surface-variant" aria-hidden="true" />
              <span className="font-label text-label-md text-on-surface tabular-nums">
                Mon, Dec 21, 2026
              </span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen((prev) => !prev)}
                aria-expanded={roleMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-primary-tint text-on-primary-container border border-primary-container hover:bg-primary-container/70 transition-colors duration-state-change ease-state-change"
              >
                {activeSession.role === 'admin' ? (
                  <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                ) : (
                  <BadgeCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                )}
                <span className="font-label text-label-md text-on-primary-container">{roleBadgeLabel}</span>
                <ChevronDown className="w-4 h-4 text-primary" aria-hidden="true" />
              </button>

              {roleMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setRoleMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 z-40 rounded-lg bg-surface border border-outline-variant shadow-[0_8px_24px_-4px_rgba(30,58,138,0.12)] py-1.5 flex flex-col"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        switchRole('admin');
                        setRoleMenuOpen(false);
                      }}
                      className={`px-3.5 py-2 text-left flex items-center gap-gutter-sm font-label text-label-md hover:bg-surface-container ${
                        activeSession.role === 'admin' ? 'text-primary bg-primary-tint/60' : 'text-on-surface'
                      }`}
                    >
                      <ShieldCheck className="w-[18px] h-[18px]" aria-hidden="true" />
                      Admin / Principal
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        switchRole('clerk');
                        setRoleMenuOpen(false);
                      }}
                      className={`px-3.5 py-2 text-left flex items-center gap-gutter-sm font-label text-label-md hover:bg-surface-container ${
                        activeSession.role === 'clerk' ? 'text-primary bg-primary-tint/60' : 'text-on-surface'
                      }`}
                    >
                      <BadgeCheck className="w-[18px] h-[18px]" aria-hidden="true" />
                      Reception / Clerk
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        switchRole('teacher');
                        setRoleMenuOpen(false);
                      }}
                      className="px-3.5 py-2 text-left flex items-center gap-gutter-sm font-label text-label-md text-on-surface hover:bg-surface-container"
                    >
                      <ClipboardCheck className="w-[18px] h-[18px]" aria-hidden="true" />
                      Teacher Attendance (Mobile)
                    </button>
                    <div className="my-1 border-t border-outline-variant/70" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setRoleMenuOpen(false);
                        signOut();
                      }}
                      className="px-3.5 py-2 text-left flex items-center gap-gutter-sm font-label text-label-md text-error hover:bg-error-container/40"
                    >
                      <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        {children}
      </div>
    </div>
  );
}
