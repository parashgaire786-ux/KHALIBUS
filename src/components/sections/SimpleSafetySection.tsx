import { Banknote, ShieldCheck, Siren } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export function SimpleSafetySection() {
  const { t } = useLanguage();

  const items = [
    {
      icon: ShieldCheck,
      title: t.simpleGuide.safetyCard1Title,
      body: t.simpleGuide.safetyCard1Body,
    },
    {
      icon: Siren,
      title: t.simpleGuide.safetyCard2Title,
      body: t.simpleGuide.safetyCard2Body,
    },
    {
      icon: Banknote,
      title: t.simpleGuide.safetyCard3Title,
      body: t.simpleGuide.safetyCard3Body,
    },
  ];

  return (
    <section id="safety" className="bg-slate-50 border-b border-slate-200 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {t.simpleGuide.safetyTitle}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.simpleGuide.safetySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-white border border-red-100 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
