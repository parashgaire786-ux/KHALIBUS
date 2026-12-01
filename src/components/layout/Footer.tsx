import { APP_CONFIG } from '../../config/app.config';
import { useLanguage } from '../../i18n/LanguageContext';
import type { PublicSeoPath } from '../../seo/seoRoutes';

export function Footer({
  onNavigateHome,
  onOpenPublish,
  onNavigatePath,
  onOpenLegal,
}: {
  onNavigateHome?: (sectionId?: string) => void;
  onOpenPublish?: () => void;
  onNavigatePath?: (path: PublicSeoPath) => void;
  onOpenLegal?: (tab: 'privacy' | 'terms') => void;
}) {
  const { language, setLanguage, t } = useLanguage();
  const isNe = language === 'ne';

  return (
    <footer className="bg-red-950 text-red-100 border-t border-red-900">
      <div className="max-w-6xl mx-auto px-6 py-14">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-10 pb-10 border-b border-red-900">
          <div className="max-w-md space-y-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome?.();
              }}
              className="font-display text-xl font-extrabold tracking-tight text-white inline-block cursor-pointer"
            >
              {APP_CONFIG.brandName}
            </a>
            <p className="text-sm text-red-100 leading-relaxed">{t.footer.tagline}</p>
            <p className="text-xs text-red-200/80 leading-relaxed">{t.footer.architectureNote}</p>
          </div>

          <div className="flex flex-wrap items-start gap-10 sm:gap-14">
            <nav aria-label="Footer navigation" className="space-y-2.5">
              <p className="text-xs font-semibold text-red-200">KHĀLI BUS</p>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome?.();
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {isNe ? 'गृहपृष्ठ (Home)' : 'Home'}
                  </a>
                </li>
                <li>
                  <a
                    href="/find-ride"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome?.('ride-search');
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {t.nav.findRide}
                  </a>
                </li>
                <li>
                  <a
                    href="/offer-ride"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenPublish?.();
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {t.nav.postSeats}
                  </a>
                </li>
                <li>
                  <a
                    href="/#how-it-works"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome?.('how-it-works');
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {t.nav.howItWorks}
                  </a>
                </li>
                <li>
                  <a
                    href="/#safety"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome?.('safety');
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {t.nav.safety}
                  </a>
                </li>
              </ul>
            </nav>

            <nav aria-label="Company and legal" className="space-y-2.5">
              <p className="text-xs font-semibold text-red-200">
                {isNe ? 'जानकारी र सहयोग' : 'Company & Support'}
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="/about"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePath?.('/about');
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {isNe ? 'हाम्रो बारेमा (About Us)' : 'About Us'}
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePath?.('/contact');
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {isNe ? 'सम्पर्क (Contact Us)' : 'Contact Us'}
                  </a>
                </li>
                <li>
                  <a
                    href="/login"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePath?.('/login');
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {isNe ? 'लगइन / दर्ता' : 'Login / Register'}
                  </a>
                </li>
                {onOpenLegal && (
                  <>
                    <li>
                      <button
                        type="button"
                        onClick={() => onOpenLegal('privacy')}
                        className="hover:text-white transition-colors cursor-pointer"
                      >
                        {t.footer.privacyLink}
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => onOpenLegal('terms')}
                        className="hover:text-white transition-colors cursor-pointer"
                      >
                        {t.footer.termsLink}
                      </button>
                    </li>
                  </>
                )}
              </ul>
            </nav>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-red-200">Language / भाषा</p>
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex items-center p-1 bg-red-900 border border-red-800 rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === 'en'
                      ? 'bg-white text-red-950'
                      : 'text-red-100 hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('ne')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === 'ne'
                      ? 'bg-white text-red-950'
                      : 'text-red-100 hover:text-white'
                  }`}
                >
                  नेपाली
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-red-200/80">
          <p>{t.footer.ipNotice}</p>
          <p className="tabular-nums shrink-0">{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
