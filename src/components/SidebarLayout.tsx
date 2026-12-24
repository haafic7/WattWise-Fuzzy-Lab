import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpenCheck,
  Briefcase,
  FlaskConical,
  Info,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Moon,
  Settings,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import { PageId } from '../types/navigation';
import { FUZZY_COLORS, FuzzyLabel } from '../utils/fuzzyLogic';

export interface NavItemConfig {
  id: PageId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'lab', label: 'Fuzzy Laboratory', shortLabel: 'Fuzzy Lab', icon: FlaskConical },
  { id: 'membership', label: 'Membership Functions', shortLabel: 'Membership', icon: Activity },
  { id: 'rules', label: 'Rule Base', shortLabel: 'Rule Base', icon: BookOpenCheck },
  {
    id: 'recommendations',
    label: 'Energy Recommendations',
    shortLabel: 'Advice',
    icon: Lightbulb,
  },
  { id: 'reports', label: 'Analysis & Reports', shortLabel: 'Reports', icon: BarChart3 },
  { id: 'services', label: 'Our Services', shortLabel: 'Services', icon: Briefcase },
  { id: 'about', label: 'About Us', shortLabel: 'About Us', icon: Info },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

interface SidebarLayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  compactLayout: boolean;
  crispOutput: number;
  classification: FuzzyLabel;
  onMouseMoveRoot: (e: React.MouseEvent<HTMLDivElement>) => void;
  children: React.ReactNode;
}

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
  compactLayout,
  crispOutput,
  classification,
  onMouseMoveRoot,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  const activeItem = NAV_ITEMS.find((n) => n.id === activePage) ?? NAV_ITEMS[0];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const handleToggleNavigation = () => {
    if (window.matchMedia('(min-width: 1024px)').matches) {
      setDesktopSidebarOpen((prev) => !prev);
    } else {
      setMobileMenuOpen((prev) => !prev);
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-r border-slate-200 dark:border-slate-800">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => handleSelectPage('intro')}
          title="Return to WattWise landing page"
          aria-label="Return to WattWise landing page"
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-lg bg-slate-900 dark:bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 font-display group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              WattWise
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Household Energy FIS
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activePage;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectPage(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left ${
                isActive
                  ? 'bg-slate-900 dark:bg-blue-600 text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Simulation Snapshot Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Active Saving Level</span>
            <span className={`font-semibold ${FUZZY_COLORS[classification].text}`}>
              {classification}
            </span>
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {crispOutput.toFixed(2)}%
          </div>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
          Smarter Energy Decisions. More Efficient Homes.
        </div>
      </div>
    </div>
  );

  return (
    <div
      onMouseMove={onMouseMoveRoot}
      className="min-h-screen relative isolate text-slate-900 dark:text-slate-100 flex"
    >
      {/* Desktop Persistent Sidebar (Collapsible) */}
      <aside
        aria-hidden={!desktopSidebarOpen}
        className={`hidden lg:block fixed inset-y-0 left-0 w-[260px] z-30 transition-transform duration-200 ease-out ${
          desktopSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-[padding-left] duration-200 ease-out ${
          desktopSidebarOpen ? 'lg:pl-[260px]' : 'lg:pl-0'
        }`}
      >
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white/88 dark:bg-slate-950/88 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={handleToggleNavigation}
                aria-expanded={desktopSidebarOpen}
                className="p-2 -ml-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Toggle navigation sidebar"
                title="Toggle navigation sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="font-bold text-slate-900 dark:text-slate-100 font-display hidden sm:inline">
                  WattWise
                </span>
                <span className="text-slate-400 hidden sm:inline">/</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {activeItem.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {activePage !== 'lab' && (
                <button
                  type="button"
                  onClick={() => onNavigate('lab')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Fuzzy Lab</span>
                </button>
              )}

              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label={
                  theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
                }
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Active Page Body */}
        <main
          className={`flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 ${
            compactLayout ? 'py-5 sm:py-6' : 'py-7 sm:py-9'
          }`}
        >
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 mt-8 no-print">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div>
              <strong className="text-slate-800 dark:text-slate-200">
                WattWise – Fuzzy Logic-Based Household Energy Management
              </strong>{' '}
              · Smarter Energy Decisions. More Efficient Homes.
            </div>
            <div className="font-mono">
              3 Inputs · 27 IF-THEN Rules · Mamdani MIN-MAX · COG
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
