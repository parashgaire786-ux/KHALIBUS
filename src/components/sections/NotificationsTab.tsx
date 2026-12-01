import { useState } from 'react';
import { Bell, CheckCheck, Star } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/bookingService';
import type { BookingDoc } from '../../types/domain';

export function NotificationsTab({
  onRateBooking,
}: {
  onRateBooking?: (booking: BookingDoc, notificationId?: string) => void;
} = {}) {
  const { language, t } = useLanguage();
  const { notifications, passengerBookings, unreadNotificationsCount } = useAuth();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [permissionState, setPermissionState] = useState<
    NotificationPermission | 'unsupported'
  >(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? window.Notification.permission
      : 'unsupported',
  );

  const handleEnableAlerts = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const result = await window.Notification.requestPermission();
    setPermissionState(result);
  };

  const handleMarkRead = async (id: string) => {
    setBusyId(id);
    try {
      await markNotificationRead(id);
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await markAllNotificationsRead(notifications);
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {t.notifications.heading}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t.notifications.subheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {permissionState === 'default' && (
            <button
              type="button"
              onClick={() => void handleEnableAlerts()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.notifications.enableAlertsBtn}</span>
            </button>
          )}
          {permissionState === 'granted' && (
            <span className="text-xs font-medium text-emerald-800 whitespace-nowrap">
              {t.notifications.alertsEnabledLabel}
            </span>
          )}
          {permissionState === 'denied' && (
            <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
              {t.notifications.alertsBlockedLabel}
            </span>
          )}

          {unreadNotificationsCount > 0 && (
            <button
              type="button"
              disabled={markingAll}
              onClick={() => void handleMarkAllRead()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.notifications.markAllReadBtn}</span>
            </button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-slate-500">
          {t.notifications.emptyNotifications}
        </p>
      ) : (
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/50">
          {notifications.map((n) => {
            const linkedBooking =
              n.type === 'trip_completed_rate'
                ? passengerBookings.find(
                    (b) =>
                      b.id === n.relatedBookingId &&
                      b.status === 'completed' &&
                      typeof b.ratingStars !== 'number',
                  )
                : undefined;

            return (
              <div
                key={n.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                  n.isRead ? '' : 'bg-white'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        n.isRead ? 'text-slate-500' : 'text-red-700'
                      }`}
                    >
                      {n.isRead
                        ? t.notifications.readLabel
                        : t.notifications.unreadLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="text-slate-500">{n.actorName}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {language === 'ne' ? n.titleNe : n.titleEn}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {language === 'ne' ? n.bodyNe : n.bodyEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
                  {linkedBooking && onRateBooking && (
                    <button
                      type="button"
                      onClick={() => onRateBooking(linkedBooking, n.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" aria-hidden="true" />
                      <span>{t.rating.rateNowBtn}</span>
                    </button>
                  )}

                  {!n.isRead && (
                    <button
                      type="button"
                      disabled={busyId === n.id}
                      onClick={() => void handleMarkRead(n.id)}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.notifications.markReadBtn}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
