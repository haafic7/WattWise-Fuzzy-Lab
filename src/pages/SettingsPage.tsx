import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Database,
  Info,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { WattWiseSettings } from '../utils/storage';

interface SettingsPageProps {
  settings: WattWiseSettings;
  evaluationCount: number;
  onUpdateSettings: (next: WattWiseSettings) => void;
  onClearHistory: () => void;
  onResetApplicationData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  evaluationCount,
  onUpdateSettings,
  onClearHistory,
  onResetApplicationData,
}) => {
  const [confirmAction, setConfirmAction] = useState<'clear' | 'reset' | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const toggleSetting = (key: keyof Omit<WattWiseSettings, 'theme'>) => {
    onUpdateSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  const handleConfirm = () => {
    if (confirmAction === 'clear') {
      onClearHistory();
      setStatusFeedback('Saved evaluation history cleared.');
    } else if (confirmAction === 'reset') {
      onResetApplicationData();
      setStatusFeedback('Application data and preferences restored to defaults.');
    }
    setConfirmAction(null);
    window.setTimeout(() => setStatusFeedback(null), 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
          WattWise · Preferences & Local Data
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
          Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure appearance, interactive background effects, and manage locally stored
          evaluations.
        </p>
      </div>

      {statusFeedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2.5 text-xs font-medium text-emerald-900 dark:text-emerald-200">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{statusFeedback}</span>
        </div>
      )}

      {/* UI Preferences */}
      <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            UI & Visual Preferences
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Preferences are saved automatically in your browser.
          </p>
        </div>

        {/* Theme Switch */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Color Theme
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Switch between Light Mode and Dark Mode across all pages and charts.
            </div>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Light
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Dark
            </button>
          </div>
        </div>

        {/* Animated Power Field Background */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Animated Power Field Background
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Interactive pixel-art turbines, transmission lines, and smart house reacting to
              inputs.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.animatedBackground}
            onClick={() => toggleSetting('animatedBackground')}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              settings.animatedBackground ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                settings.animatedBackground ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Colorful Cursor Trail */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Colorful Cursor Trail
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Display the interactive colorful mosaic square trail following pointer movement.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.cursorTrail}
            onClick={() => toggleSetting('cursorTrail')}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              settings.cursorTrail ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                settings.cursorTrail ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Compact Spacing */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Compact Layout Density
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Reduce outer content padding for higher information density on wide screens.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.compactLayout}
            onClick={() => toggleSetting('compactLayout')}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              settings.compactLayout ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                settings.compactLayout ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Application Information */}
      <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Application Information
          </h2>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Application</dt>
            <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              WattWise – Fuzzy Logic-Based Household Energy Management
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Inference Engine</dt>
            <dd className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
              Mamdani FIS · 3 Inputs · 27 Rules · Centroid COA
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Persistence Mode</dt>
            <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
              Browser localStorage ({evaluationCount} saved{' '}
              {evaluationCount === 1 ? 'record' : 'records'})
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Telemetry Status</dt>
            <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
              Interactive Simulation (No hardware sensor connection)
            </dd>
          </div>
        </dl>
      </section>

      {/* Data Management */}
      <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Database className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Data Management
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Evaluation History
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Application Data
          </button>
        </div>

        {confirmAction && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-3">
            <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {confirmAction === 'clear'
                    ? 'Confirm clearing all saved evaluation records?'
                    : 'Confirm resetting all application data and preferences?'}
                </p>
                <p className="mt-0.5 text-amber-800 dark:text-amber-300">
                  {confirmAction === 'clear'
                    ? 'This removes every saved evaluation record from localStorage.'
                    : 'This restores default sample evaluations, default slider values (5 people, 50 kWh, 28 °C), and default UI preferences.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirm}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
