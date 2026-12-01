import { useState } from 'react';
import { Check, Layers, Smartphone } from 'lucide-react';
import { APP_CONFIG } from '../../config/app.config';
import { PLATFORM_CAPABILITY_GROUPS } from '../../constants/rfpData';
import { useLanguage } from '../../i18n/LanguageContext';
import type { UserRole } from '../../types/domain';

export function EcosystemSection() {
  const { t, pick } = useLanguage();
  const [activeRole, setActiveRole] = useState<UserRole>('passenger');

  const activeGroup =
    PLATFORM_CAPABILITY_GROUPS.find((group) => group.role === activeRole) ??
    PLATFORM_CAPABILITY_GROUPS[0];

  return (
    <section id="platforms" className="bg-slate-950 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white text-balance">
              {t.ecosystem.sectionTitle}
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              {t.ecosystem.sectionLead}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Platform roles"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg self-start"
          >
            {PLATFORM_CAPABILITY_GROUPS.map((group) => {
              const selected = group.role === activeRole;
              return (
                <button
                  key={group.role}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveRole(group.role)}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-white text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {pick(group.title)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-2 pb-6 border-b border-slate-800">
              <p className="text-xs font-medium text-red-400">
                {activeGroup.platforms}
              </p>
              <h3 className="font-display text-2xl font-bold text-white">
                {pick(activeGroup.title)}
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {pick(activeGroup.subtitle)}
              </p>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-semibold text-slate-400">
                {t.ecosystem.capabilitiesHeading}
              </p>
              <ul className="space-y-3.5">
                {activeGroup.capabilities.map((cap, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-slate-200">
                    <Check
                      className="w-4 h-4 text-red-400 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{pick(cap)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-slate-200">
                <Smartphone className="w-5 h-5 text-red-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold">
                  {t.ecosystem.architectureNoteTitle}
                </h3>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {t.ecosystem.architectureNoteBody}
              </p>
            </div>

            <div className="border-t border-slate-800 pt-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>RFP Stack Blueprint</span>
              </div>
              <dl className="divide-y divide-slate-800 text-sm">
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Mobile Targets</dt>
                  <dd className="font-medium text-slate-100 text-right">
                    Android · iOS (Flutter-ready)
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">API Contract</dt>
                  <dd className="font-mono text-xs text-slate-200 text-right">
                    {APP_CONFIG.apiReadiness.protocol} · {APP_CONFIG.apiReadiness.apiVersion}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Planned Database</dt>
                  <dd className="font-medium text-slate-100 text-right">
                    PostgreSQL + PostGIS
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Languages</dt>
                  <dd className="font-medium text-slate-100 text-right">
                    नेपाली · English
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
