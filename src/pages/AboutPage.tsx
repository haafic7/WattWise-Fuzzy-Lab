import React from 'react';
import { Compass, Eye, HeartHandshake, Leaf, Lightbulb, ShieldCheck, Sparkles } from 'lucide-react';

const CORE_VALUES = [
  {
    icon: Sparkles,
    title: 'Innovation',
    desc: 'Applying Mamdani fuzzy inference to bridge real-world uncertainty and clear energy guidance.',
  },
  {
    icon: Lightbulb,
    title: 'Efficiency',
    desc: 'Focusing household decisions on high-impact electrical and thermal adjustments without guesswork.',
  },
  {
    icon: Leaf,
    title: 'Sustainability',
    desc: 'Supporting lower daily kilowatt-hour consumption and responsible residential electricity habits.',
  },
  {
    icon: HeartHandshake,
    title: 'User-Friendliness',
    desc: 'Translating mathematical membership functions and 27 fuzzy rules into plain, intuitive visuals.',
  },
  {
    icon: ShieldCheck,
    title: 'Continuous Improvement',
    desc: 'Iteratively refining simulation accuracy, educational transparency, and usability.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
          WattWise · Project Purpose & Values
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
          About Us
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Learn about the purpose, mission, vision, and guiding values behind WattWise – Fuzzy
          Logic-Based Household Energy Management.
        </p>
      </div>

      {/* About WattWise */}
      <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-3">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          About WattWise
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
          <strong>WattWise – Fuzzy Logic-Based Household Energy Management</strong> is an
          educational and practical simulation platform designed to help households understand how
          occupancy, daily electricity consumption, and indoor temperature interact to shape energy
          conservation targets. Built around a 3-input, 27-rule Mamdani Fuzzy Inference System,
          WattWise makes intelligent energy evaluation transparent, interactive, and accessible.
        </p>
      </section>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
            <Compass className="w-5 h-5" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Our Mission
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            To empower households and learners with clear, interpretable fuzzy-logic tools that turn
            everyday occupancy, electricity usage, and temperature readings into practical,
            actionable energy-saving decisions.
          </p>
        </section>

        <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <Eye className="w-5 h-5" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Our Vision
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Smarter Energy Decisions. More Efficient Homes — a future where residential energy
            management is intelligent, explainable, and effortless for every household.
          </p>
        </section>
      </div>

      {/* Core Values */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Our Core Values
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CORE_VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {val.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {val.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Project / Organisation Details (Clearly Marked Placeholders) */}
      <section className="bg-slate-50/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
          <p className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
            Organisation & Project Metadata (Placeholder Template)
          </p>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            Project Information
          </h2>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Application Name</dt>
            <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              WattWise – Fuzzy Logic-Based Household Energy Management
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Organisation / Team</dt>
            <dd className="font-mono text-slate-700 dark:text-slate-300 mt-0.5">
              [Project Team / Institution Name Placeholder]
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Contact Email</dt>
            <dd className="font-mono text-slate-700 dark:text-slate-300 mt-0.5">
              [contact@wattwise-project.example]
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
};
