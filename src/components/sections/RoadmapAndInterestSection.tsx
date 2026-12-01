import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DEVELOPMENT_PHASES } from '../../constants/rfpData';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  isValidNepalMobile,
  submitPilotInterest,
} from '../../services/profileService';
import type { PilotInterestFormState } from '../../types/domain';

const INITIAL_FORM: PilotInterestFormState = {
  fullName: '',
  mobileNumber: '',
  cityOrCorridor: '',
  role: 'driver',
};

export function RoadmapAndInterestSection() {
  const { t, pick } = useLanguage();
  const { user, pilotInterests, signInWithGoogle, refreshProfiles } = useAuth();
  const [form, setForm] = useState<PilotInterestFormState>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] =
    useState<PilotInterestFormState | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError(t.roadmap.signInRequired);
      return;
    }

    if (
      form.fullName.trim().length < 2 ||
      !isValidNepalMobile(form.mobileNumber) ||
      form.cityOrCorridor.trim().length < 2
    ) {
      setError(t.roadmap.validationError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await submitPilotInterest(user.uid, form);
      await refreshProfiles();
      setSubmittedRecord(form);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save pilot registration.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setSubmittedRecord(null);
    setError(null);
  };

  return (
    <section id="pilot-interest" className="bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-3xl space-y-3 pb-12">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            {t.roadmap.sectionTitle}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            {t.roadmap.sectionLead}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
            {DEVELOPMENT_PHASES.map((phase) => {
              const isActive = phase.status === 'active';
              const isCompleted = phase.status === 'completed';
              return (
                <div
                  key={phase.phaseNumber}
                  className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                    isActive ? 'bg-slate-50' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums pt-0.5 shrink-0 ${
                        isActive
                          ? 'text-red-700'
                          : isCompleted
                            ? 'text-emerald-700'
                            : 'text-slate-400'
                      }`}
                    >
                      0{phase.phaseNumber}
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {pick(phase.title)}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {pick(phase.scope)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-red-700'
                        : isCompleted
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {isCompleted
                      ? t.roadmap.statusCompleted
                      : isActive
                        ? t.roadmap.statusActive
                        : t.roadmap.statusUpcoming}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8">
              <div className="space-y-2 pb-6 border-b border-slate-200">
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {t.roadmap.interestTitle}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t.roadmap.interestLead}
                </p>
              </div>

              {!user ? (
                <div className="pt-6 space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {t.roadmap.signInRequired}
                  </p>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="w-full h-11 px-5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {t.roadmap.signInSaveBtn}
                  </button>
                </div>
              ) : submittedRecord ? (
                <div className="pt-6 space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1.5">
                      <p className="text-base font-semibold text-slate-900">
                        {t.roadmap.submittedTitle}
                      </p>
                      <p className="text-xs font-medium text-slate-500 tabular-nums">
                        {submittedRecord.fullName} · {submittedRecord.mobileNumber} ·{' '}
                        {submittedRecord.cityOrCorridor}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed pt-1">
                        {t.roadmap.submittedBody}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {t.roadmap.resetForm}
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => void handleSubmit(e)}
                  noValidate
                  className="pt-6 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="pilot-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.roadmap.nameLabel}
                    </label>
                    <input
                      id="pilot-name"
                      type="text"
                      maxLength={100}
                      value={form.fullName}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, fullName: e.target.value }))
                      }
                      placeholder={t.roadmap.namePlaceholder}
                      className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pilot-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.roadmap.phoneLabel}
                    </label>
                    <input
                      id="pilot-phone"
                      type="tel"
                      maxLength={16}
                      value={form.mobileNumber}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, mobileNumber: e.target.value }))
                      }
                      placeholder={t.roadmap.phonePlaceholder}
                      className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pilot-corridor"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t.roadmap.corridorLabel}
                    </label>
                    <input
                      id="pilot-corridor"
                      type="text"
                      maxLength={120}
                      value={form.cityOrCorridor}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          cityOrCorridor: e.target.value,
                        }))
                      }
                      placeholder={t.roadmap.corridorPlaceholder}
                      className="w-full h-11 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.roadmap.roleLabel}
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-lg">
                      {(
                        [
                          { id: 'passenger', label: t.roadmap.rolePassenger },
                          { id: 'driver', label: t.roadmap.roleDriver },
                          { id: 'fleet_partner', label: t.roadmap.rolePartner },
                        ] as const
                      ).map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({ ...prev, role: option.id }))
                          }
                          className={`px-2 py-2 text-xs font-semibold rounded-md transition-colors truncate cursor-pointer ${
                            form.role === option.id
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-11 px-5 text-sm font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {t.roadmap.submitBtn}
                  </button>
                </form>
              )}
            </div>

            {user && pilotInterests.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <p className="text-xs font-semibold text-slate-500">
                  {t.roadmap.savedListHeading}
                </p>
                <div className="divide-y divide-slate-200">
                  {pilotInterests.map((item) => (
                    <div key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                      <p className="text-sm font-semibold text-slate-900">
                        {item.cityOrCorridor}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {item.fullName} · {item.mobileNumber} · {item.role}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
