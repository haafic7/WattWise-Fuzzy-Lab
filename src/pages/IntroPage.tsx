import React from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  FlaskConical,
  Lightbulb,
  LineChart,
  Sliders,
  Thermometer,
  Users,
  Zap,
} from 'lucide-react';
import { PageId } from '../types/navigation';

interface IntroPageProps {
  onNavigate: (page: PageId) => void;
}

const FEATURES = [
  {
    icon: FlaskConical,
    title: 'Fuzzy Logic Energy Evaluation',
    desc: 'Uses a Mamdani Fuzzy Inference System to convert real-world household conditions into an objective Energy Saving Level.',
  },
  {
    icon: Sliders,
    title: 'Real-Time Input Simulation',
    desc: 'Adjust Household Occupancy, Daily Electricity Consumption, and Indoor Temperature interactively to test scenarios instantly.',
  },
  {
    icon: LineChart,
    title: 'Membership Function Visualisation',
    desc: 'Inspect Low, Medium, and High trapezoidal and triangular curves across all inputs and the output variable.',
  },
  {
    icon: BookOpen,
    title: '27 Fuzzy IF-THEN Rules',
    desc: 'Every combination of the three household inputs is explicitly governed by 27 transparent, verifiable IF-THEN rules.',
  },
  {
    icon: Lightbulb,
    title: 'Energy-Saving Recommendations',
    desc: 'Receive practical, context-aware household recommendations matched to your calculated saving classification.',
  },
  {
    icon: BarChart3,
    title: 'Analysis and Reports',
    desc: 'Save evaluations locally, compare past runs side by side, and print or export structured simulation reports.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Enter Household Information',
    desc: 'Users provide household occupancy (0–10 people), daily electricity consumption (0–100 kWh), and indoor temperature (16–40 °C).',
  },
  {
    step: '02',
    title: 'Fuzzy Logic Evaluation',
    desc: 'The system processes the three inputs using membership functions, evaluates 27 IF-THEN rules via MIN-MAX inference, and computes the Centroid.',
  },
  {
    step: '03',
    title: 'Receive Recommendations',
    desc: 'WattWise calculates a crisp Energy Saving Level (0–100%), classifies it as Low, Medium, or High, and presents tailored recommendations.',
  },
];

export const IntroPage: React.FC<IntroPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
            WattWise · Fuzzy Logic-Based Household Energy Management
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            Smarter Energy Decisions. More Efficient Homes.
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            <strong>WattWise</strong> is an interactive household energy management simulation built
            on a 3-input, 27-rule Mamdani Fuzzy Inference System. It evaluates occupancy, daily
            electricity consumption, and indoor temperature to help households understand energy
            efficiency and make informed saving decisions.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              Try Fuzzy Laboratory
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Explore Dashboard
            </button>
          </div>
        </div>

        {/* Household Energy Architecture Illustration */}
        <div className="lg:col-span-5">
          <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
            <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              Mamdani Inference Architecture
            </div>
            <svg
              viewBox="0 0 360 220"
              className="w-full h-auto"
              role="img"
              aria-label="Household fuzzy logic evaluation flow diagram"
            >
              {/* Smart Home Roof & Frame */}
              <path
                d="M 180 18 L 285 78 L 265 78 L 265 148 L 95 148 L 95 78 L 75 78 Z"
                className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-600"
                strokeWidth="2"
              />
              {/* Solar Roof Accent */}
              <polygon
                points="180,22 260,68 180,68"
                className="fill-blue-600/20 stroke-blue-600 dark:stroke-blue-400"
                strokeWidth="1.5"
              />
              {/* Three Input Nodes */}
              <rect
                x="110"
                y="84"
                width="140"
                height="24"
                rx="4"
                className="fill-blue-50 dark:fill-blue-950/60 stroke-blue-300 dark:stroke-blue-700"
              />
              <text
                x="180"
                y="100"
                textAnchor="middle"
                className="fill-blue-800 dark:fill-blue-300 font-mono text-[10px] font-semibold"
              >
                Occupancy · kWh · Temp
              </text>

              <rect
                x="110"
                y="116"
                width="140"
                height="22"
                rx="4"
                className="fill-amber-50 dark:fill-amber-950/60 stroke-amber-300 dark:stroke-amber-700"
              />
              <text
                x="180"
                y="131"
                textAnchor="middle"
                className="fill-amber-800 dark:fill-amber-300 font-mono text-[10px] font-semibold"
              >
                27 Fuzzy Rules + Centroid
              </text>

              {/* Output Banner */}
              <path
                d="M 180 148 L 180 168"
                className="stroke-emerald-600 dark:stroke-emerald-400"
                strokeWidth="2"
              />
              <rect
                x="75"
                y="168"
                width="210"
                height="34"
                rx="6"
                className="fill-emerald-600 dark:fill-emerald-700"
              />
              <text
                x="180"
                y="189"
                textAnchor="middle"
                className="fill-white font-mono text-[11px] font-semibold"
              >
                Energy Saving Level (0–100%)
              </text>
            </svg>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <Users className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>0–10 People</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>0–100 kWh</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <Thermometer className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>16–40 °C</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About WattWise */}
      <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-3">
        <p className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
          About WattWise
        </p>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Evaluating Household Energy Efficiency with Fuzzy Logic
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
          Conventional energy trackers rely on rigid thresholds that ignore household context.
          WattWise uses fuzzy logic to evaluate <strong>household occupancy</strong>,{' '}
          <strong>daily electricity consumption</strong>, and <strong>indoor temperature</strong>{' '}
          together—capturing overlapping real-world conditions so households receive fair,
          transparent energy-saving scores and practical guidance.
        </p>
      </section>

      {/* Key Features */}
      <section className="space-y-5">
        <div>
          <p className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
            Capabilities
          </p>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
            Key Features
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
              >
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {feat.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
            Process Overview
          </p>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
            How It Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 first:border-0 md:pl-6 first:pl-0 space-y-2"
            >
              <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                Step {item.step}
              </span>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
