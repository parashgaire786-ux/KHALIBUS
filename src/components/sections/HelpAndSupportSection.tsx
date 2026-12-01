import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  LifeBuoy,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { submitSafetyReport } from '../../services/adminAndSafetyService';

export function HelpAndSupportSection({
  mode,
  onBackToSearch,
  onOpenSafety,
  onSwitchView,
}: {
  mode: 'help' | 'support';
  onBackToSearch: () => void;
  onOpenSafety: () => void;
  onSwitchView: (next: 'help' | 'support') => void;
}) {
  const { language, t } = useLanguage();
  const { user, appMode, userAccount, userSafetyReports, refreshProfiles } = useAuth();

  const supportTickets = userSafetyReports.filter((rep) =>
    rep.description.startsWith('[Support:'),
  );

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const faqs = [
    { q: t.helpSupport.faq1Q, a: t.helpSupport.faq1A },
    { q: t.helpSupport.faq2Q, a: t.helpSupport.faq2A },
    { q: t.helpSupport.faq3Q, a: t.helpSupport.faq3A },
    { q: t.helpSupport.faq4Q, a: t.helpSupport.faq4A },
  ];

  const handleSupportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    const combinedText = subject.trim()
      ? `[Support: ${subject.trim()}] ${description.trim()}`
      : description.trim();
    if (combinedText.length < 10) {
      setFeedback({
        type: 'error',
        message: 'Please write at least 10 characters describing your question.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await submitSafetyReport({
        reporterUid: user.uid,
        reporterName:
          userAccount?.fullName?.trim() || user.displayName?.trim() || 'User',
        reporterRole: appMode === 'driver' ? 'driver' : 'passenger',
        category: 'other',
        description: combinedText,
      });
      await refreshProfiles();
      setSubject('');
      setDescription('');
      setFeedback({
        type: 'success',
        message: t.helpSupport.supportSubmittedMsg,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to send support message.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-slate-50 border-b border-slate-200 min-h-[75vh]">
      <div className="max-w-4xl mx-auto px-6 py-10 lg:py-14 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-red-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.nav.backToSearch}</span>
          </button>

          <div
            role="tablist"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'help'}
              onClick={() => onSwitchView('help')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === 'help'
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {t.profileDrawer.help}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'support'}
              onClick={() => onSwitchView('support')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === 'support'
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {t.profileDrawer.support}
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-red-700 to-red-900 text-white p-6 sm:p-8 space-y-2">
          <div className="inline-flex items-center gap-2 text-red-100 text-xs font-semibold">
            {mode === 'help' ? (
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
            ) : (
              <LifeBuoy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>KHĀLI BUS Nepal</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            {mode === 'help' ? t.helpSupport.helpTitle : t.helpSupport.supportTitle}
          </h1>
          <p className="text-sm text-red-100 max-w-2xl leading-relaxed">
            {mode === 'help'
              ? t.helpSupport.helpSubtitle
              : t.helpSupport.supportSubtitle}
          </p>
        </div>

        {mode === 'help' ? (
          <div className="space-y-4">
            {faqs.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-2"
              >
                <h2 className="font-display text-base font-bold text-slate-900">
                  {item.q}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
              </div>
            ))}

            <div className="rounded-2xl bg-red-50 border border-red-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-red-950">
                  {t.helpSupport.emergencyTitle}
                </h3>
                <p className="text-xs sm:text-sm text-red-900">
                  {t.helpSupport.emergencyBody}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSafety}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                <span>{t.helpSupport.goToSafetyBtn}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {t.helpSupport.supportFormHeading}
            </h2>

            {feedback && (
              <div
                role={feedback.type === 'error' ? 'alert' : 'status'}
                className={`p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {feedback.type === 'success' && (
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            <form
              onSubmit={(e) => void handleSupportSubmit(e)}
              className="space-y-4"
            >
              <div>
                <input
                  type="text"
                  maxLength={100}
                  placeholder={t.helpSupport.supportSubjectPlaceholder}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                />
              </div>

              <div>
                <textarea
                  required
                  rows={5}
                  minLength={10}
                  maxLength={450}
                  placeholder={t.helpSupport.supportDescriptionPlaceholder}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 min-h-[44px] text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? '...' : t.helpSupport.supportSubmitBtn}
                </button>

                <button
                  type="button"
                  onClick={onOpenSafety}
                  className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  {t.helpSupport.goToSafetyBtn} →
                </button>
              </div>
            </form>

            {supportTickets.length > 0 && (
              <div className="pt-6 border-t border-slate-200 space-y-3">
                <h3 className="font-display text-base font-bold text-slate-900">
                  {language === 'ne'
                    ? 'मेरा सहयोग अनुरोध र एडमिनको जवाफ'
                    : 'My Support Tickets & Admin Replies'}
                </h3>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/50">
                  {supportTickets.map((ticket) => (
                    <div key={ticket.id} className="p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900">
                          {ticket.status === 'resolved'
                            ? language === 'ne'
                              ? 'समाधान भयो (Resolved)'
                              : 'Resolved'
                            : ticket.status === 'investigating'
                              ? language === 'ne'
                                ? 'हेरिँदै छ (Investigating)'
                                : 'Investigating'
                              : ticket.status === 'dismissed'
                                ? language === 'ne'
                                  ? 'बन्द गरियो (Closed)'
                                  : 'Closed'
                                : language === 'ne'
                                  ? 'पेन्डिङ (Open)'
                                  : 'Open'}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                        {ticket.description}
                      </p>
                      {ticket.adminResolutionNotes && (
                        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-0.5">
                          <p className="font-bold">
                            {language === 'ne' ? 'एडमिनको जवाफ:' : 'Admin Reply:'}
                          </p>
                          <p className="leading-relaxed">
                            {ticket.adminResolutionNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
