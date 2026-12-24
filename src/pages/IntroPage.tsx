import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpenCheck,
  FlaskConical,
  Home,
  LayoutDashboard,
  Lightbulb,
  LineChart,
  Thermometer,
  Users,
  Zap,
} from 'lucide-react';
import { FUZZY_COLORS, FuzzyInferenceResult } from '../utils/fuzzyLogic';
import { PageId } from '../types/navigation';

interface IntroPageProps {
  currentResult: FuzzyInferenceResult;
  evaluationCount: number;
  onEnterWorkspace: (page: PageId) => void;
}

const HERO_IMAGE_SRC = '/assets/aistudio/Gemini_Generated_Image_1f0be6f2a219d585_ad7ae961.jpeg';

const STEPS = [
  {
    number: '01',
    title: 'Enter Household Information',
    desc: 'Set household occupancy (0–10 people), daily electricity consumption (0–100 kWh), and indoor temperature (16–40 °C).',
  },
  {
    number: '02',
    title: 'Fuzzy Logic Evaluation',
    desc: 'WattWise fuzzifies all three inputs, evaluates 27 Mamdani IF-THEN rules via MIN-MAX composition, and computes the Centre of Gravity (COG).',
  },
  {
    number: '03',
    title: 'Receive Recommendations',
    desc: 'Get a crisp Energy Saving Level (0–100%), its Low, Medium, or High classification, and tailored household guidance.',
  },
];

export const IntroPage: React.FC<IntroPageProps> = ({
  currentResult,
  evaluationCount,
  onEnterWorkspace,
}) => {
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Section 1: Hero */}
      <section id="hero" className="scroll-mt-20 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col justify-center gap-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              WattWise
              <span className="mx-1.5" aria-hidden="true">·</span>
              Fuzzy Logic-Based Household Energy Management
            </p>

            <h1 className="text-[clamp(2.15rem,4vw,3.35rem)] leading-[1.08] font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance font-display">
              Smarter Energy Decisions. More Efficient Homes.
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[60ch]">
              An interactive simulation built on a 3-input, 27-rule Mamdani Fuzzy Inference System.
              Evaluate occupancy, daily electricity usage, and indoor temperature together to find a
              balanced household Energy Saving Level.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onEnterWorkspace('dashboard')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[260px]">
            {!heroImageFailed ? (
              <img
                src={HERO_IMAGE_SRC}
                alt="Illustration of a modern energy-efficient smart home with rooftop solar panels and warmly lit occupied rooms"
                referrerPolicy="no-referrer"
                onError={() => setHeroImageFailed(true)}
                className="w-full h-full object-cover object-center lg:h-full"
              />
            ) : (
              <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center gap-3 p-8 text-center bg-gradient-to-br from-sky-50 via-white to-emerald-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
                <div className="w-12 h-12 rounded-xl bg-blue-600/10 text-blue-700 dark:text-blue-400 flex items-center justify-center">
                  <Home className="w-6 h-6" />
                </div>
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Household Energy Management Simulation
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Occupancy, daily kWh usage, and indoor temperature evaluated via Mamdani fuzzy
                  logic.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Variable Summary Strip */}
        <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="p-5 sm:p-6 space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Users className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Input 1</span>
              <span aria-hidden="true">·</span>
              <span>Occupancy</span>
            </div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              0–10 People
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Low, Medium, and High overlapping household presence curves.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Input 2</span>
              <span aria-hidden="true">·</span>
              <span>Daily Usage (24h)</span>
            </div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              0–100 kWh/day
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Daily electricity consumption evaluated against occupant demand.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Thermometer className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Input 3</span>
              <span aria-hidden="true">·</span>
              <span>Ambient Comfort</span>
            </div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              16–40 °C
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Indoor temperature shaping thermal and cooling efficiency targets.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Overview / About WattWise */}
      <section
        id="overview"
        className="scroll-mt-20 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-4 space-y-2">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            About WattWise
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance font-display">
            Context-aware energy evaluation without rigid cutoffs.
          </h2>
        </div>

        <div className="lg:col-span-8 space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[70ch]">
          <p>
            Traditional household energy checkers trigger blunt warnings whenever electricity usage
            crosses a single fixed number. That ignores whether one person or eight people are home,
            or whether indoor temperatures are mild or sweltering.
          </p>
          <p>
            <strong>WattWise</strong> evaluates <strong>household occupancy</strong>,{' '}
            <strong>daily electricity consumption</strong>, and <strong>indoor temperature</strong>{' '}
            together using overlapping triangular and trapezoidal membership functions. Twenty-seven
            transparent IF-THEN rules blend smoothly into a single COG Energy Saving Level
            between 0% and 100%, paired with practical conservation guidance.
          </p>
        </div>
      </section>

      {/* Section 3: Asymmetric Clickable Feature Preview Bento Grid */}
      <section id="features" className="scroll-mt-20 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              Explore the Workspace
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-display">
              Jump straight into any WattWise tool.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Select any card below to open its interactive workspace view.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Primary Wide Card 1: Dashboard */}
          <button
            type="button"
            onClick={() => onEnterWorkspace('dashboard')}
            className="md:col-span-7 group text-left bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center">
                  <LayoutDashboard className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap shrink-0">
                  Open Dashboard
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>

              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-display">
                Dashboard Overview
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-[54ch]">
                Review active input summaries, the COG output gauge, aggregated fuzzy curve,
                and your recent saved evaluation history at a glance.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-4 font-mono tabular-nums text-xs">
              <div>
                <div className="font-sans text-slate-500 dark:text-slate-400">Current Output</div>
                <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {currentResult.crispOutput.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="font-sans text-slate-500 dark:text-slate-400">Classification</div>
                <div
                  className={`text-base font-bold font-sans mt-0.5 ${FUZZY_COLORS[currentResult.classification].text}`}
                >
                  {currentResult.classification}
                </div>
              </div>
              <div>
                <div className="font-sans text-slate-500 dark:text-slate-400">Saved Runs</div>
                <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {evaluationCount}
                </div>
              </div>
            </div>
          </button>

          {/* Primary Wide Card 2: Fuzzy Laboratory */}
          <button
            type="button"
            onClick={() => onEnterWorkspace('lab')}
            className="md:col-span-5 group text-left bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap shrink-0">
                  Launch Lab
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>

              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 font-display">
                Fuzzy Laboratory
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Adjust all three household sliders live, run demonstration presets, inspect the full
                5-step inference pipeline, and save snapshots to your history.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              <span>{currentResult.occupancy} ppl</span>
              <span aria-hidden="true">·</span>
              <span>{currentResult.consumption} kWh/day</span>
              <span aria-hidden="true">·</span>
              <span>{currentResult.temperature} °C</span>
            </div>
          </button>

          {/* Secondary Row: 4 Focused Clickable Cards */}
          <button
            type="button"
            onClick={() => onEnterWorkspace('membership')}
            className="md:col-span-6 lg:col-span-3 group text-left bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl p-5 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <div className="space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center">
                <LineChart className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Membership Functions
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Inspect Low, Medium, and High trapezoidal and triangular fuzzy curves for all
                variables.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
              Explore curves
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEnterWorkspace('rules')}
            className="md:col-span-6 lg:col-span-3 group text-left bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl p-5 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <div className="space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center">
                <BookOpenCheck className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Rule Base
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Search and filter all 27 IF-THEN Mamdani rules with live firing strengths for your
                inputs.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
              View 27 rules
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEnterWorkspace('recommendations')}
            className="md:col-span-6 lg:col-span-3 group text-left bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl p-5 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <div className="space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center">
                <Lightbulb className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Energy Recommendations
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Receive practical, comfort-safe guidance matched to your calculated saving level.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
              Read guidance
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onEnterWorkspace('reports')}
            className="md:col-span-6 lg:col-span-3 group text-left bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl p-5 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <div className="space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Analysis & Reports
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Compare saved evaluations side by side, inspect rule breakdowns, and export CSV or
                PDF reports.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
              Open reports
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </button>
        </div>
      </section>

      {/* Section 4: How It Works */}
      <section
        id="how-it-works"
        className="scroll-mt-20 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Process Overview
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-display">
            How It Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          {STEPS.map((item, idx) => (
            <div
              key={item.number}
              className={`space-y-2.5 ${
                idx === 0
                  ? 'pb-6 md:pb-0 md:pr-8'
                  : idx === 1
                    ? 'py-6 md:py-0 md:px-8'
                    : 'pt-6 md:pt-0 md:pl-8'
              }`}
            >
              <div className="text-xs font-mono font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                {item.number}.
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-display">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Architecture & Final CTA */}
      <section
        id="architecture"
        className="scroll-mt-20 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Inference Architecture
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance font-display">
            Transparent math from raw inputs to COG output.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[58ch]">
            Every calculation follows the five standard Mamdani stages: fuzzification, MIN rule
            evaluation across 27 rules, MIN implication clipping, MAX aggregation, and Centre of
            Gravity (COG) defuzzification into Low (0–39%), Medium (40–69%), or High (70–100%).
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 pt-1">
            <span>3 Inputs</span>
            <span aria-hidden="true">·</span>
            <span>27 IF-THEN Rules</span>
            <span aria-hidden="true">·</span>
            <span>10% COG Sampling Step</span>
          </div>

          <div className="pt-3">
            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Open Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-5 sm:p-6">
            <svg
              viewBox="0 0 360 220"
              className="w-full h-auto"
              role="img"
              aria-label="Mamdani fuzzy inference pipeline diagram from three household inputs through 27 rules to Energy Saving Level output"
            >
              <path
                d="M 180 18 L 285 78 L 265 78 L 265 148 L 95 148 L 95 78 L 75 78 Z"
                className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-600"
                strokeWidth="2"
              />
              <polygon
                points="180,22 260,68 180,68"
                className="fill-blue-600/18 stroke-blue-600 dark:stroke-blue-400"
                strokeWidth="1.5"
              />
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
                27 Fuzzy Rules + COG
              </text>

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
          </div>
        </div>
      </section>
    </div>
  );
};
