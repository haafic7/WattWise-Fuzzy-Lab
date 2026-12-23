import React, { useEffect, useMemo, useState } from 'react';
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
import { SidebarLayout } from './components/SidebarLayout';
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

  const renderPage = () => {
    switch (activePage) {
      case 'intro':
        return <IntroPage onNavigate={handleNavigate} />;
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
        {renderPage()}
      </SidebarLayout>
    </>
  );
}
