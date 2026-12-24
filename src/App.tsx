import React, { useEffect, useMemo, useRef, useState } from 'react';
import { runMamdaniInference, VARIABLES } from './utils/fuzzyLogic';
import {
  EvaluationRecord,
  loadEvaluations,
  loadSettings,
  resetAllLocalData,
  saveEvaluations,
  saveSettings,
  WattWiseSettings,
} from './utils/storage';
import { PageId } from './types/navigation';
import { LandingLayout } from './components/LandingLayout';
import { SidebarLayout } from './components/SidebarLayout';
import { TransitionTarget, WorkspaceTransition } from './components/WorkspaceTransition';
import { AnimatedPowerFieldBackground } from './components/AnimatedPowerFieldBackground';
import { ColorfulCursorTrail } from './components/ColorfulCursorTrail';
import { IntroPage } from './pages/IntroPage';
import { DashboardPage } from './pages/DashboardPage';
import { FuzzyLabPage } from './pages/FuzzyLabPage';
import { MembershipPage } from './pages/MembershipPage';
import { RuleBasePage } from './pages/RuleBasePage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { ReportsPage } from './pages/ReportsPage';
import { ServicesPage } from './pages/ServicesPage';
import { AboutPage } from './pages/AboutPage';
import { SettingsPage } from './pages/SettingsPage';

const DEFAULT_OCCUPANCY = VARIABLES.occupancy.defaultValue; // 5
const DEFAULT_CONSUMPTION = VARIABLES.consumption.defaultValue; // 50
const DEFAULT_TEMPERATURE = VARIABLES.temperature.defaultValue; // 28

const VALID_PAGES: PageId[] = [
  'intro',
  'dashboard',
  'lab',
  'membership',
  'rules',
  'recommendations',
  'reports',
  'services',
  'about',
  'settings',
];

const PAGE_LABELS: Record<PageId, string> = {
  intro: 'WattWise',
  dashboard: 'Dashboard',
  lab: 'Fuzzy Laboratory',
  membership: 'Membership Functions',
  rules: 'Rule Base',
  recommendations: 'Energy Recommendations',
  reports: 'Analysis & Reports',
  services: 'Our Services',
  about: 'About Us',
  settings: 'Settings',
};

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'intro';
  const rawHash = window.location.hash.replace(/^#/, '') as PageId;
  return VALID_PAGES.includes(rawHash) ? rawHash : 'intro';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [occupancy, setOccupancy] = useState<number>(DEFAULT_OCCUPANCY);
  const [consumption, setConsumption] = useState<number>(DEFAULT_CONSUMPTION);
  const [temperature, setTemperature] = useState<number>(DEFAULT_TEMPERATURE);
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>(() => loadEvaluations());
  const [settings, setSettings] = useState<WattWiseSettings>(() => loadSettings());
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.35 });
  const [transitionTarget, setTransitionTarget] = useState<TransitionTarget | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const transitionTimersRef = useRef<{ swap?: number; finish?: number }>({});

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handleChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Clean up any pending transition timers on unmount
  useEffect(() => {
    const timers = transitionTimersRef.current;
    return () => {
      if (timers.swap) window.clearTimeout(timers.swap);
      if (timers.finish) window.clearTimeout(timers.finish);
    };
  }, []);

  // Sync Tailwind dark class with settings.theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    saveSettings(settings);
  }, [settings]);

  // Persist evaluations whenever updated
  useEffect(() => {
    saveEvaluations(evaluations);
  }, [evaluations]);

  // Sync URL hash for back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      const next = window.location.hash.replace(/^#/, '') as PageId;
      if (VALID_PAGES.includes(next)) {
        setActivePage(next);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Animated transition when crossing from the standalone landing page into the workspace
  const handleEnterWorkspace = (page: PageId) => {
    const targetPage = page === 'intro' ? 'dashboard' : page;
    if (transitionTarget) return;

    const swapDelay = prefersReducedMotion ? 40 : 420;
    const totalDuration = prefersReducedMotion ? 120 : 720;

    setTransitionTarget({ label: PAGE_LABELS[targetPage] });

    transitionTimersRef.current.swap = window.setTimeout(() => {
      setActivePage(targetPage);
      if (window.location.hash !== `#${targetPage}`) {
        window.location.hash = targetPage;
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, swapDelay);

    transitionTimersRef.current.finish = window.setTimeout(() => {
      setTransitionTarget(null);
    }, totalDuration);
  };

  const result = useMemo(
    () => runMamdaniInference(occupancy, consumption, temperature),
    [occupancy, consumption, temperature]
  );

  const handleResetInputs = () => {
    setOccupancy(DEFAULT_OCCUPANCY);
    setConsumption(DEFAULT_CONSUMPTION);
    setTemperature(DEFAULT_TEMPERATURE);
  };

  const handleSaveEvaluation = () => {
    const newRecord: EvaluationRecord = {
      id: `eval-${Date.now()}`,
      timestamp: new Date().toISOString(),
      occupancy,
      consumption,
      temperature,
      crispOutput: Number(result.crispOutput.toFixed(2)),
      classification: result.classification,
      activatedRuleIds: result.activatedRules.map((r) => r.id),
      isSimulatedSample: false,
      label: `Lab Run (${occupancy} ppl, ${consumption} kWh, ${temperature} °C)`,
    };
    setEvaluations((prev) => [newRecord, ...prev]);
  };

  const handleLoadEvaluation = (record: EvaluationRecord) => {
    setOccupancy(record.occupancy);
    setConsumption(record.consumption);
    setTemperature(record.temperature);
  };

  const handleDeleteEvaluation = (id: string) => {
    setEvaluations((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setEvaluations([]);
  };

  const handleResetApplicationData = () => {
    const { evaluations: resetEvals, settings: resetSettings } = resetAllLocalData();
    setEvaluations(resetEvals);
    setSettings(resetSettings);
    handleResetInputs();
  };

  const handleToggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleRootMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, e.clientY / (window.innerHeight || 1)));
    setPointer({ x, y });
  };

  const renderWorkspacePage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            currentResult={result}
            evaluations={evaluations}
            onNavigate={handleNavigate}
            onLoadEvaluation={handleLoadEvaluation}
          />
        );
      case 'lab':
        return (
          <FuzzyLabPage
            occupancy={occupancy}
            consumption={consumption}
            temperature={temperature}
            result={result}
            onChangeOccupancy={setOccupancy}
            onChangeConsumption={setConsumption}
            onChangeTemperature={setTemperature}
            onReset={handleResetInputs}
            onSaveEvaluation={handleSaveEvaluation}
            onNavigate={handleNavigate}
          />
        );
      case 'membership':
        return <MembershipPage result={result} />;
      case 'rules':
        return <RuleBasePage result={result} />;
      case 'recommendations':
        return <RecommendationsPage result={result} onNavigate={handleNavigate} />;
      case 'reports':
        return (
          <ReportsPage
            evaluations={evaluations}
            onLoadEvaluation={handleLoadEvaluation}
            onDeleteEvaluation={handleDeleteEvaluation}
            onNavigate={handleNavigate}
          />
        );
      case 'services':
        return <ServicesPage />;
      case 'about':
        return <AboutPage />;
      case 'settings':
        return (
          <SettingsPage
            settings={settings}
            evaluationCount={evaluations.length}
            onUpdateSettings={setSettings}
            onClearHistory={handleClearHistory}
            onResetApplicationData={handleResetApplicationData}
          />
        );
      default:
        return (
          <DashboardPage
            currentResult={result}
            evaluations={evaluations}
            onNavigate={handleNavigate}
            onLoadEvaluation={handleLoadEvaluation}
          />
        );
    }
  };

  return (
    <>
      {settings.cursorTrail && <ColorfulCursorTrail />}
      {settings.animatedBackground && (
        <AnimatedPowerFieldBackground
          pointer={pointer}
          classification={result.classification}
          consumption={consumption}
          crispOutput={result.crispOutput}
          occupancy={occupancy}
          theme={settings.theme}
        />
      )}

      <WorkspaceTransition target={transitionTarget} reducedMotion={prefersReducedMotion} />

      {activePage === 'intro' ? (
        <LandingLayout
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
          onEnterWorkspace={handleEnterWorkspace}
          onMouseMoveRoot={handleRootMouseMove}
        >
          <IntroPage
            currentResult={result}
            evaluationCount={evaluations.length}
            onEnterWorkspace={handleEnterWorkspace}
          />
        </LandingLayout>
      ) : (
        <SidebarLayout
          activePage={activePage}
          onNavigate={handleNavigate}
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
          compactLayout={settings.compactLayout}
          crispOutput={result.crispOutput}
          classification={result.classification}
          onMouseMoveRoot={handleRootMouseMove}
        >
          {renderWorkspacePage()}
        </SidebarLayout>
      )}
    </>
  );
}
