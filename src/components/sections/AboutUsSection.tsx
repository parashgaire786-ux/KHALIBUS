import { ArrowLeft, Car, Compass, ShieldCheck, Users } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type { PublicSeoPath } from '../../seo/seoRoutes';

export function AboutUsSection({
  onBack,
  onNavigatePath,
}: {
  onBack: () => void;
  onNavigatePath: (path: PublicSeoPath) => void;
}) {
  const { language, t } = useLanguage();
  const isNe = language === 'ne';

  const pillars = [
    {
      icon: Car,
      title: isNe ? 'खाली सिट र फिर्ती यात्रा मिलान' : 'Empty-Seat & Return-Trip Matching',
      body: isNe
        ? 'नेपालका राजमार्गमा खाली फर्किने कार, जिप, भ्यान वा दुईपाङ्ग्रे सवारीका चालक र एउटै बाटो जाने यात्रुहरूलाई जोड्ने साझा यात्रा प्लेटफर्म।'
        : 'Connects drivers travelling along Nepal highways with empty car, SUV, van, or two-wheeler seats and passengers heading along the same route.',
    },
    {
      icon: ShieldCheck,
      title: isNe ? 'पहिचान र सवारी सुरक्षा' : 'Verified Profiles & Vehicle Standards',
      body: isNe
        ? 'Google/Facebook साइन–इन, नेपालको मोबाइल OTP प्रमाणीकरण, चालक लाइसेन्स जाँच र इन–एप च्याटमार्फत सुरक्षित यात्रा समन्वय।'
        : 'Built around verified user accounts, Nepal mobile OTP checks, driver licence verification, and in-app trip coordination.',
    },
    {
      icon: Users,
      title: isNe ? 'समुदाय–केन्द्रित खर्च साझेदारी' : 'Community Cost Sharing Across Nepal',
      body: isNe
        ? 'काठमाडौँ, पोखरा, बुटवल, चितवनलगायत सहरहरूबीच इन्धन र यात्रा खर्च बाँड्दै यात्रालाई सहज र किफायती बनाउने लक्ष्य।'
        : 'Helps passengers find affordable intercity travel across Kathmandu, Pokhara, Butwal, Chitwan, and regional corridors while offsetting fuel costs.',
    },
  ];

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
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>KHĀLI BUS Nepal</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {isNe
                ? 'KHĀLI BUS को बारेमा — नेपालको राइड शेयरिङ तथा सवारी बुकिङ प्लेटफर्म'
                : "About KHĀLI BUS — Nepal's Ride Sharing & Vehicle Booking Platform"}
            </h1>
            <p className="text-sm text-red-100 leading-relaxed max-w-2xl">
              {isNe
                ? 'खाली सिटलाई आम्दानी र सहज यात्रामा बदल्ने नेपालको आफ्नै सहर–सहर राइड शेयरिङ प्लेटफर्म।'
                : 'Connecting drivers with empty seats and passengers travelling along the same Nepal highway routes for reliable, cost-shared journeys.'}
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pillars.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="w-9 h-9 rounded-lg bg-red-100 text-red-700 flex items-center justify-center">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {item.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.body}</p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-red-50/70 border border-red-100 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {isNe ? 'यात्रा सुरु गर्न तयार हुनुहुन्छ?' : 'Ready to share or book a ride?'}
                </h2>
                <p className="text-sm text-slate-600">
                  {isNe
                    ? 'यात्रा खोज्नुहोस्, खाली सिट पोस्ट गर्नुहोस्, वा सहयोगका लागि सम्पर्क गर्नुहोस्।'
                    : 'Browse available highway rides, post your empty seats, or reach our online support desk.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href="/find-ride"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/find-ride');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  {isNe ? 'यात्रा खोज्नुहोस्' : 'Find a Ride'}
                </a>
                <a
                  href="/offer-ride"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/offer-ride');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
                >
                  {isNe ? 'सिट राख्नुहोस्' : 'Offer a Ride'}
                </a>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePath('/contact');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
                >
                  {isNe ? 'सम्पर्क गर्नुहोस्' : 'Contact Us'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
