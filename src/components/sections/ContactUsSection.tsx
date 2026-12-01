import { ArrowLeft, Globe, LifeBuoy, MessageSquare, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { PublicSeoPath } from '../../seo/seoRoutes';

export function ContactUsSection({
  isSignedIn,
  onBack,
  onNavigatePath,
}: {
  isSignedIn: boolean;
  onBack: () => void;
  onNavigatePath: (path: PublicSeoPath) => void;
}) {
  const { language, t } = useLanguage();
  const isNe = language === 'ne';

  return (
    <section className="bg-slate-50 min-h-[75vh] py-10 px-4 sm:px-6 border-b border-slate-200">
      <div className="max-w-4xl mx-auto space-y-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-red-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.nav.backToSearch}</span>
        </a>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 sm:px-8 py-7 bg-gradient-to-br from-red-700 via-red-700 to-red-900 text-white space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-100">
              <LifeBuoy className="w-4 h-4" aria-hidden="true" />
              <span>KHĀLI BUS Nepal · Support</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {isNe
                ? 'सम्पर्क तथा सहयोग (Contact & Support)'
                : 'Contact & Online Support — KHĀLI BUS Nepal'}
            </h1>
            <p className="text-sm text-red-100 leading-relaxed max-w-2xl">
              {isNe
                ? 'यात्रा बुकिङ, खाता सुरक्षा, वा सवारी प्रमाणीकरणसम्बन्धी कुनै पनि प्रश्नका लागि KHĀLI BUS अनलाइन सहयोग प्रयोग गर्नुहोस्।'
                : 'Reach KHĀLI BUS online support for help with ride bookings, driver verification, or safety guidelines.'}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="w-9 h-9 rounded-lg bg-red-100 text-red-700 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                </div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {isNe ? 'इन–एप सहयोग डेस्क' : 'In-App Support Desk'}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isNe
                    ? 'आफ्नो खातामा लगइन गरी सहयोग अनुरोध पठाउन र एडमिनको जवाफ हेर्न सकिन्छ।'
                    : 'Sign in to submit a direct support ticket and track replies from the KHĀLI BUS team.'}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="w-9 h-9 rounded-lg bg-red-100 text-red-700 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {isNe ? 'सुरक्षा तथा रिपोर्टिङ' : 'Safety & Trip Reporting'}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isNe
                    ? 'बुकिङपछि चालकसँग एपभित्रै च्याट गर्नुहोस् र आवश्यकता पर्दा सुरक्षा रिपोर्ट पठाउनुहोस्।'
                    : 'Keep trip chats inside the app after booking and submit safety reports anytime from your account.'}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="w-9 h-9 rounded-lg bg-red-100 text-red-700 flex items-center justify-center">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                </div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {isNe ? 'आधिकारिक वेबसाइट' : 'Official Platform URL'}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  <a
                    href="https://khalibus.pages.dev/"
                    className="font-semibold text-red-700 hover:underline break-all"
                  >
                    https://khalibus.pages.dev/
                  </a>
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-red-50/70 border border-red-100 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {isSignedIn
                    ? isNe
                      ? 'सहायता टिकट पठाउनुहोस्'
                      : 'Open Support Ticket Form'
                    : isNe
                      ? 'सहयोग पठाउन लगइन गर्नुहोस्'
                      : 'Sign in to Send a Support Request'}
                </h2>
                <p className="text-sm text-slate-600">
                  {isNe
                    ? 'सुरक्षित पहिचानका लागि सहायता सन्देश लगइन गरिएको खाताबाट मात्र पठाइन्छ।'
                    : 'For account security, direct support tickets are linked to your verified KHĀLI BUS account.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href="/login"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/login');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  {isNe ? 'लगइन / दर्ता' : 'Login / Register'}
                </a>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/about');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
                >
                  {isNe ? 'हाम्रो बारेमा' : 'About Us'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
