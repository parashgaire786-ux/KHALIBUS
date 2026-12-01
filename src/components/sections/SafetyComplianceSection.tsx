import { Lock, Scale, ShieldAlert } from 'lucide-react';
import {
  APPROVED_PAYMENT_PROVIDERS,
  SAFETY_AND_LEGAL_REQUIREMENTS,
} from '../../constants/rfpData';
import { useLanguage } from '../../i18n/LanguageContext';

export function SafetyComplianceSection() {
  const { t, pick } = useLanguage();

  return (
    <section id="safety" className="bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-3xl space-y-3 pb-12">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            {t.safety.sectionTitle}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.safety.sectionLead}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-red-700" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-slate-900">
                {t.safety.verificationTitle}
              </h3>
            </div>

            <div className="divide-y divide-slate-200">
              {SAFETY_AND_LEGAL_REQUIREMENTS.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-1">
                  <h4 className="text-sm sm:text-base font-semibold text-slate-900">
                    {pick(item.area)}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {pick(item.requirement)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5 text-red-700" aria-hidden="true" />
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {t.safety.paymentsTitle}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {APPROVED_PAYMENT_PROVIDERS.map((provider) => (
                  <div
                    key={provider.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                  >
                    <p className="font-display text-base font-bold text-slate-900">
                      {provider.name}
                    </p>
                    <p className="text-xs font-medium text-slate-500">
                      {pick(provider.type)}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      {pick(provider.complianceNote)}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2 border-t border-slate-200">
                {t.safety.paymentsPolicy}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2.5">
                <Scale className="w-5 h-5 text-red-700" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {t.safety.legalComplianceTitle}
                </h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.safety.legalComplianceBody}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
