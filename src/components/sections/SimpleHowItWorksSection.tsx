import { useMemo } from 'react';
import { Car, CheckCircle2, MessageSquare, Search } from 'lucide-react';
import { useVehicleCatalog } from '../../contexts/VehicleCatalogContext';
import { useLanguage } from '../../i18n/LanguageContext';

export function SimpleHowItWorksSection() {
  const { language, t } = useLanguage();
  const { categories } = useVehicleCatalog();

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive).slice(0, 8),
    [categories],
  );

  const steps = [
    {
      icon: Search,
      title: t.simpleGuide.step1Title,
      body: t.simpleGuide.step1Body,
    },
    {
      icon: MessageSquare,
      title: t.simpleGuide.step2Title,
      body: t.simpleGuide.step2Body,
    },
    {
      icon: CheckCircle2,
      title: t.simpleGuide.step3Title,
      body: t.simpleGuide.step3Body,
    },
  ];

  return (
    <section id="how-it-works" className="bg-white border-b border-slate-200 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-14">
        <div className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              {t.simpleGuide.howTitle}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {t.simpleGuide.howSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="p-6 rounded-2xl bg-red-50/45 border border-red-100 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-red-700 text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {step.body}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-r from-red-700 to-red-800 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <p className="font-display text-base font-bold text-white">
                {t.simpleGuide.returnExampleTitle}
              </p>
              <p className="text-sm text-red-100 leading-relaxed">
                {t.simpleGuide.returnExampleBody}
              </p>
            </div>
            <a
              href="#ride-search"
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-red-800 bg-white rounded-xl hover:bg-red-50 transition-colors whitespace-nowrap shrink-0"
            >
              {t.hero.primaryCta}
            </a>
          </div>
        </div>

        <div className="pt-10 border-t border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div className="max-w-2xl space-y-1.5">
              <div className="inline-flex items-center gap-2 text-red-700">
                <Car className="w-4 h-4" aria-hidden="true" />
                <span className="text-xs font-semibold">
                  {t.simpleGuide.vehiclesTitle}
                </span>
              </div>
              <p className="text-sm sm:text-base text-slate-600">
                {t.simpleGuide.vehiclesSubtitle}
              </p>
            </div>
            <p className="text-xs font-medium text-slate-500">
              {t.simpleGuide.vehiclesExcludedNote}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {activeCategories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
              >
                <p className="font-display text-sm font-bold text-slate-900">
                  {language === 'ne' ? cat.nameNe : cat.nameEn}
                </p>
                <p className="text-xs text-slate-600 tabular-nums">
                  1–{cat.maxLegalSeatsCap} {t.bookings.seatsLabel}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
