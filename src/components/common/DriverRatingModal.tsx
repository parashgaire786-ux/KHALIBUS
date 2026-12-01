import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, ShieldAlert, Star, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { submitDriverRating } from '../../services/ratingService';
import { markNotificationRead } from '../../services/bookingService';
import type { BookingDoc } from '../../types/domain';

export function DriverRatingModal({
  booking,
  notificationId,
  onClose,
  onRated,
  onOpenSafetyReport,
}: {
  booking: BookingDoc | null;
  notificationId?: string | null;
  onClose: () => void;
  onRated?: () => void;
  onOpenSafetyReport?: (booking: BookingDoc) => void;
}) {
  const { t } = useLanguage();
  const { user, userAccount, refreshProfiles } = useAuth();

  const [arrivedSafely, setArrivedSafely] = useState(true);
  const [stars, setStars] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!booking) return;
    setArrivedSafely(true);
    setStars(5);
    setComment('');
    setError(null);
    setSaved(false);
  }, [booking]);

  useEffect(() => {
    if (!booking) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [booking, onClose]);

  if (!booking || !user) return null;

  const passengerDisplayName =
    userAccount?.fullName?.trim() || user.displayName?.trim() || 'Passenger';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await submitDriverRating({
        booking,
        passengerUid: user.uid,
        passengerDisplayName,
        arrivedSafely,
        stars,
        comment,
      });
      if (notificationId) {
        await markNotificationRead(notificationId).catch(() => {});
      }
      await refreshProfiles();
      setSaved(true);
      onRated?.();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save driver rating.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.rating.modalTitle}
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-[1px] p-4 flex items-center justify-center overflow-y-auto"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="bg-red-700 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">
              {t.rating.modalTitle}
            </h2>
            <p className="text-xs text-red-100 mt-0.5 truncate">
              {booking.driverDisplayName} · {booking.tripSummary}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {saved ? (
          <div className="p-6 space-y-5 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-slate-800 leading-relaxed">
              {t.rating.thankYouSaved}
            </p>
            <div className="flex flex-col gap-2">
              {!arrivedSafely && onOpenSafetyReport && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSafetyReport(booking);
                  }}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  <span>{t.rating.reportIssueAfterBtn}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-5">
            <p className="text-xs text-slate-600 leading-relaxed">
              {t.rating.modalSubtitle}
            </p>

            {/* Safe Arrival Question */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-slate-800">
                {t.rating.arrivedSafelyQuestion}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setArrivedSafely(true)}
                  className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer ${
                    arrivedSafely
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  ✓ {t.rating.arrivedYes}
                </button>
                <button
                  type="button"
                  onClick={() => setArrivedSafely(false)}
                  className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer ${
                    !arrivedSafely
                      ? 'bg-red-50 border-red-600 text-red-900'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  ! {t.rating.arrivedIssue}
                </button>
              </div>
            </div>

            {/* 1-5 Star Selector */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-slate-800">
                {t.rating.starsPrompt}
              </span>
              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = value <= stars;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setStars(value)}
                      aria-label={`${value} star`}
                      className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 transition-transform ${
                          active
                            ? 'fill-amber-400 text-amber-500 scale-105'
                            : 'text-slate-300'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
                <span className="text-sm font-bold text-slate-900 tabular-nums pl-1">
                  {stars}/5
                </span>
              </div>
            </div>

            {/* Optional Comment */}
            <div>
              <label
                htmlFor="driver-rating-comment"
                className="block text-xs font-bold text-slate-800 mb-1.5"
              >
                {t.rating.commentLabel}
              </label>
              <textarea
                id="driver-rating-comment"
                rows={3}
                maxLength={240}
                placeholder={t.rating.commentPlaceholder}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full p-3 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-semibold text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              {submitting ? t.rating.submittingBtn : t.rating.submitBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
