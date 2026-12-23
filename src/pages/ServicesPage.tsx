import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  Home,
  KeyRound,
  Send,
} from 'lucide-react';

interface ServiceItem {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  summary: string;
  scope: string[];
}

const SERVICES: ServiceItem[] = [
  {
    id: 'household-consultation',
    icon: Home,
    title: 'Household Energy Consultation',
    summary:
      'Structured home energy audits evaluating occupancy patterns, daily kWh usage, and indoor thermal conditions to reduce avoidable waste.',
    scope: [
      'Appliance load profiling and standby audit',
      'Room-by-room thermal comfort assessment',
      'Actionable daily conservation schedules',
    ],
  },
  {
    id: 'smart-energy-solutions',
    icon: Cpu,
    title: 'Smart Energy Management Solutions',
    summary:
      'Intelligent decision-support configurations for smart homes combining occupancy awareness, indoor temperature feedback, and load balancing.',
    scope: [
      'Occupancy-responsive HVAC and lighting rules',
      'Automated energy-saving threshold tuning',
      'Peak-period load shifting workflows',
    ],
  },
  {
    id: 'business-building',
    icon: Building2,
    title: 'Business and Building Energy Solutions',
    summary:
      'Scalable fuzzy-logic energy evaluation frameworks tailored for offices, multi-unit residential complexes, and commercial buildings.',
    scope: [
      'Zone-based occupancy and kWh benchmarking',
      'Facility thermal efficiency reporting',
      'Multi-zone conservation action plans',
    ],
  },
  {
    id: 'custom-system-dev',
    icon: Code2,
    title: 'Custom Energy Management System Development',
    summary:
      'Bespoke software engineering for organisations seeking tailored Mamdani inference engines, rule bases, and interactive simulation dashboards.',
    scope: [
      'Custom fuzzy membership and rule engineering',
      'Integration with existing metering telemetry',
      'Dedicated reporting and scenario analysis portals',
    ],
  },
  {
    id: 'software-licensing',
    icon: KeyRound,
    title: 'Software Licensing and Custom Solutions',
    summary:
      'Institutional, educational, and enterprise licensing of the WattWise evaluation engine and white-label deployment packages.',
    scope: [
      'Academic and research lab deployments',
      'On-premise or private cloud software packaging',
      'Documentation and technical handover support',
    ],
  },
];

export const ServicesPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedService, setSelectedService] = useState(SERVICES[0].title);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedData, setSubmittedData] = useState<{
    fullName: string;
    email: string;
    service: string;
  } | null>(null);

  const handleSelectServiceForEnquiry = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    setSubmittedData(null);
    const formEl = document.getElementById('service-enquiry-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const emailTrimmed = email.trim();
    if (!emailTrimmed) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!selectedService.trim()) {
      nextErrors.selectedService = 'Please select a service.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please include brief enquiry details (at least 10 characters).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmittedData({
      fullName: fullName.trim(),
      email: emailTrimmed,
      service: selectedService,
    });
    setFullName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
          WattWise · Advisory & Engineering Capabilities
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
          Our Services
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Explore the energy management consultation and fuzzy-logic software services supported by
          the WattWise platform.
        </p>
      </div>

      {/* 5 Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {SERVICES.map((service) => {
          const Icon = service.icon;
          return (
            <article
              key={service.id}
              className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {service.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {service.summary}
                </p>
                <ul className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  {service.scope.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 font-bold">·</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectServiceForEnquiry(service.title)}
                className="inline-flex items-center justify-center gap-1.5 w-full px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Enquire About This Service
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          );
        })}
      </div>

      {/* Service Enquiry Form */}
      <section
        id="service-enquiry-form"
        className="scroll-mt-20 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 max-w-3xl"
      >
        <div className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
          <p className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
            Service Enquiry Form · Frontend Prototype Demonstration
          </p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Request Service Information
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Submit an enquiry below to preview the form validation workflow. Because WattWise runs as
            a client-side web application, no live email is transmitted or consultation booked.
          </p>
        </div>

        {submittedData && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-emerald-900 dark:text-emerald-200">
              <div className="font-semibold text-sm">
                Prototype Enquiry Recorded Locally (Demo Confirmation)
              </div>
              <p>
                Thank you, <strong>{submittedData.fullName}</strong> ({submittedData.email}). Your
                enquiry for <strong>{submittedData.service}</strong> passed validation. Note: This
                is a frontend prototype demonstration — no actual email was sent or consultation
                scheduled.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="enquiry-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="enquiry-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-blue-600"
              />
              {errors.fullName && (
                <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="enquiry-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="enquiry-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-blue-600"
              />
              {errors.email && (
                <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.email}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="enquiry-service"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Service Interested In
            </label>
            <select
              id="enquiry-service"
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-blue-600"
            >
              {SERVICES.map((s) => (
                <option key={s.id} value={s.title}>
                  {s.title}
                </option>
              ))}
            </select>
            {errors.selectedService && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                {errors.selectedService}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="enquiry-message"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Message / Enquiry Details
            </label>
            <textarea
              id="enquiry-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your household, building, or custom software requirements..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-blue-600"
            />
            {errors.message && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{errors.message}</p>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Submit Enquiry (Demo)
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
