import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldAlert,
  Star,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  agreeDirectCashSettlement,
  cancelBooking,
  completeBooking,
  confirmBookingRequest,
  confirmDirectCashSettled,
  recordGatewayInitiation,
  rejectBookingRequest,
  sendBookingMessage,
  subscribeToBookingMessages,
} from '../../services/bookingService';
import {
  fetchPaymentProviders,
  initiateConnectIpsPayload,
  initiateEsewaPayment,
  initiateKhaltiPayment,
} from '../../services/paymentService';
import type {
  BookingDoc,
  BookingMessageDoc,
  BookingPaymentStatus,
  BookingStatus,
  PaymentProviderStatus,
} from '../../types/domain';

function BookingChatPanel({ booking }: { booking: BookingDoc }) {
  const { t } = useLanguage();
  const { user, userAccount, isAdmin } = useAuth();
  const [messages, setMessages] = useState<BookingMessageDoc[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.uid) {
      setMessages([]);
      return;
    }
    const unsub = subscribeToBookingMessages(booking, user.uid, setMessages, {
      isAdmin,
    });
    return () => unsub();
  }, [booking.id, booking.passengerUid, booking.driverUid, user?.uid, isAdmin]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !draft.trim()) return;
    setChatError(null);
    setSending(true);
    const senderName =
      userAccount?.fullName?.trim() || user.displayName?.trim() || 'User';

    try {
      await sendBookingMessage({
        booking,
        senderUid: user.uid,
        senderName,
        text: draft,
      });
      setDraft('');
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Could not send message.',
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
      <p className="text-xs font-semibold text-slate-700">
        {t.bookings.chatHeading}
      </p>

      {messages.length === 0 ? (
        <p className="text-xs text-slate-500">{t.bookings.emptyMessages}</p>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {messages.map((msg) => {
            const isOwn = msg.senderUid === user?.uid;
            return (
              <div
                key={msg.id}
                className={`p-3 rounded-xl border text-xs space-y-1 ${
                  isOwn
                    ? 'bg-slate-900 border-slate-900 text-white ml-6'
                    : 'bg-white border-slate-200 text-slate-900 mr-6'
                }`}
              >
                <p
                  className={`font-semibold ${
                    isOwn ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {msg.senderName}
                </p>
                <p className="leading-relaxed">{msg.text}</p>
              </div>
            );
          })}
        </div>
      )}

      {chatError && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {chatError}
        </p>
      )}

      <form onSubmit={(e) => void handleSend(e)} className="flex gap-2">
        <input
          type="text"
          maxLength={300}
          placeholder={t.bookings.chatPlaceholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="flex-1 h-10 px-3 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700"
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="inline-flex items-center gap-1.5 px-4 h-10 text-xs font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.bookings.sendMessageBtn}</span>
        </button>
      </form>
    </div>
  );
}

const isActiveBookingStatus = (status: BookingStatus) =>
  status === 'requested' || status === 'confirmed';

export function BookingsTab({
  onReportSafety,
  onRateBooking,
}: {
  onReportSafety?: (booking: BookingDoc, role: 'passenger' | 'driver') => void;
  onRateBooking?: (booking: BookingDoc) => void;
} = {}) {
  const { language, t } = useLanguage();
  const {
    user,
    appMode,
    userAccount,
    driverTrips,
    passengerBookings,
    driverBookings,
    refreshProfiles,
  } = useAuth();

  const [roleView, setRoleView] = useState<'passenger' | 'driver'>(appMode);
  const [lifecycleTab, setLifecycleTab] = useState<'upcoming' | 'past'>(
    'upcoming',
  );
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [openChatId, setOpenChatId] = useState<string | null>(null);
  const [providers, setProviders] = useState<PaymentProviderStatus[]>([]);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    setRoleView(appMode);
  }, [appMode]);

  useEffect(() => {
    void fetchPaymentProviders().then((res) => {
      if (res?.providers) {
        setProviders(res.providers);
      }
    });
  }, []);

  const actorName =
    userAccount?.fullName?.trim() || user?.displayName?.trim() || 'User';

  const activeSourceList =
    roleView === 'passenger' ? passengerBookings : driverBookings;

  const { upcomingBookings, pastBookings } = useMemo(() => {
    const upcoming: BookingDoc[] = [];
    const past: BookingDoc[] = [];
    for (const b of activeSourceList) {
      if (isActiveBookingStatus(b.status)) {
        upcoming.push(b);
      } else {
        past.push(b);
      }
    }
    return { upcomingBookings: upcoming, pastBookings: past };
  }, [activeSourceList]);

  const displayedBookings =
    lifecycleTab === 'upcoming' ? upcomingBookings : pastBookings;

  const getPaymentStatusText = (
    status: BookingPaymentStatus,
    bookingStatus?: BookingStatus,
  ): string => {
    switch (status) {
      case 'direct_cash_agreed':
        return t.bookings.paymentStatusDirectCash;
      case 'gateway_initiated':
        return t.bookings.paymentStatusGatewayInitiated;
      case 'settled_verified':
        return t.bookings.paymentStatusSettled;
      default:
        return bookingStatus === 'completed'
          ? t.bookings.paymentCompletedWithoutGateway
          : t.bookings.paymentPendingLabel;
    }
  };

  const submitEsewaFormRedirect = (
    gatewayUrl: string,
    formFields: Record<string, string>,
  ) => {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = gatewayUrl;
    for (const [k, v] of Object.entries(formFields)) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = k;
      input.value = v;
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
  };

  const handleGatewayPay = async (
    booking: BookingDoc,
    method: 'esewa' | 'khalti' | 'connectips',
  ) => {
    if (!user) return;
    const providerCfg = providers.find((p) => p.id === method);
    if (!providerCfg?.configured) {
      setFeedback({
        type: 'error',
        message: t.bookings.onlineGatewaysDisabledNotice,
      });
      return;
    }
    setFeedback(null);
    setBusyBookingId(booking.id);
    try {
      if (method === 'esewa') {
        const res = await initiateEsewaPayment({
          bookingId: booking.id,
          totalAmountNpr: booking.totalContributionNpr,
        });
        if (!res.ok) {
          setFeedback({ type: 'error', message: res.error });
          return;
        }
        await recordGatewayInitiation(booking, user.uid, 'esewa', res.transactionUuid);
        submitEsewaFormRedirect(res.gatewayUrl, res.formFields);
      } else if (method === 'khalti') {
        const res = await initiateKhaltiPayment({
          bookingId: booking.id,
          totalAmountNpr: booking.totalContributionNpr,
          tripSummary: booking.tripSummary,
          customerName: actorName,
        });
        if (!res.ok) {
          setFeedback({ type: 'error', message: res.error });
          return;
        }
        await recordGatewayInitiation(booking, user.uid, 'khalti', res.pidx);
        window.location.assign(res.paymentUrl);
      } else {
        const res = await initiateConnectIpsPayload({
          bookingId: booking.id,
          totalAmountNpr: booking.totalContributionNpr,
        });
        if (!res.ok) {
          setFeedback({ type: 'error', message: res.error });
          return;
        }
        await recordGatewayInitiation(booking, user.uid, 'connectips', res.txnId);
        setFeedback({
          type: 'success',
          message: `ConnectIPS transaction payload created (${res.txnId}).`,
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to start payment.',
      });
    } finally {
      setBusyBookingId(null);
    }
  };

  const getStatusLabel = (status: BookingStatus): string => {
    switch (status) {
      case 'requested':
        return t.bookings.statusRequested;
      case 'confirmed':
        return t.bookings.statusConfirmed;
      case 'rejected':
        return t.bookings.statusRejected;
      case 'cancelled_by_passenger':
        return t.bookings.statusCancelledPax;
      case 'cancelled_by_driver':
        return t.bookings.statusCancelledDrv;
      case 'completed':
        return t.bookings.statusCompleted;
    }
  };

  const statusToneClass = (status: BookingStatus): string => {
    switch (status) {
      case 'confirmed':
      case 'completed':
        return 'text-emerald-700';
      case 'requested':
        return 'text-amber-700';
      default:
        return 'text-red-700';
    }
  };

  const statusDotClass = (status: BookingStatus): string => {
    switch (status) {
      case 'confirmed':
      case 'completed':
        return 'bg-emerald-500';
      case 'requested':
        return 'bg-amber-500';
      default:
        return 'bg-red-500';
    }
  };

  const runAction = async (
    bookingId: string,
    fn: () => Promise<void>,
    successMsg?: string,
  ) => {
    setFeedback(null);
    setBusyBookingId(bookingId);
    try {
      await fn();
      await refreshProfiles();
      if (successMsg) {
        setFeedback({ type: 'success', message: successMsg });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to update booking.',
      });
    } finally {
      setBusyBookingId(null);
    }
  };

  const canChat = (status: BookingStatus) =>
    status === 'requested' || status === 'confirmed';

  return (
    <div className="space-y-6">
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

      {/* BlaBlaCar-style Top Switch: My Passenger Rides vs Driver Ride Requests */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => {
              setRoleView('passenger');
              setOpenChatId(null);
            }}
            className={`px-4 h-10 text-xs sm:text-sm font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer tabular-nums ${
              roleView === 'passenger'
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {t.rideFlow.yourRidesTab} ({passengerBookings.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setRoleView('driver');
              setOpenChatId(null);
            }}
            className={`px-4 h-10 text-xs sm:text-sm font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer tabular-nums ${
              roleView === 'driver'
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {t.rideFlow.driverRequestsTab} ({driverBookings.length})
          </button>
        </div>

        {/* Upcoming & Active vs Past & Cancelled sub-tabs */}
        <div className="inline-flex items-center gap-1 border-b sm:border-b-0 border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setLifecycleTab('upcoming')}
            className={`px-3.5 h-9 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              lifecycleTab === 'upcoming'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'text-slate-600 hover:bg-slate-100 border border-transparent'
            }`}
          >
            {t.rideFlow.upcomingTab} ({upcomingBookings.length})
          </button>
          <button
            type="button"
            onClick={() => setLifecycleTab('past')}
            className={`px-3.5 h-9 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              lifecycleTab === 'past'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'text-slate-600 hover:bg-slate-100 border border-transparent'
            }`}
          >
            {t.rideFlow.pastTab} ({pastBookings.length})
          </button>
        </div>
      </div>

      {/* Section Heading */}
      <div className="space-y-1">
        <h3 className="font-display text-lg font-bold text-slate-900">
          {roleView === 'passenger'
            ? t.bookings.passengerHeading
            : t.bookings.driverHeading}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {roleView === 'passenger'
            ? t.bookings.passengerSubheading
            : t.bookings.driverSubheading}
        </p>
      </div>

      {/* Ride Cards List */}
      {displayedBookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 text-center space-y-3">
          <p className="text-sm font-medium text-slate-600">
            {roleView === 'passenger'
              ? t.bookings.emptyPassengerBookings
              : t.bookings.emptyDriverBookings}
          </p>
          {lifecycleTab === 'upcoming' && pastBookings.length > 0 && (
            <button
              type="button"
              onClick={() => setLifecycleTab('past')}
              className="inline-flex items-center px-4 h-9 text-xs font-bold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
            >
              {t.rideFlow.pastTab} ({pastBookings.length})
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {displayedBookings.map((b) => {
            const isPassengerView = roleView === 'passenger';
            const isCancellable =
              b.status === 'requested' || b.status === 'confirmed';
            const chatOpen = openChatId === b.id;

            return (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs hover:border-slate-300 transition-colors space-y-4"
              >
                {/* Top Status & Fare Row */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${statusDotClass(b.status)}`}
                        aria-hidden="true"
                      />
                      <span
                        className={`text-xs font-bold ${statusToneClass(b.status)}`}
                      >
                        {getStatusLabel(b.status)}
                      </span>
                    </div>
                    <h4 className="font-display text-base sm:text-lg font-bold text-slate-900">
                      {b.tripSummary}
                    </h4>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-display text-lg font-extrabold text-slate-900 tabular-nums">
                      NPR {b.totalContributionNpr}
                    </p>
                    <p className="text-xs text-slate-500 font-medium tabular-nums">
                      {b.seatsRequested} {t.bookings.seatsLabel}
                    </p>
                  </div>
                </div>

                {/* BlaBlaCar Vertical Pickup -> Dropoff Path */}
                <div className="flex items-stretch gap-3 py-1">
                  <div className="flex flex-col items-center py-1 shrink-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full border-2 border-slate-900 bg-white"
                      aria-hidden="true"
                    />
                    <span
                      className="w-0.5 flex-1 min-h-[20px] bg-slate-300 my-1"
                      aria-hidden="true"
                    />
                    <MapPin
                      className="w-3.5 h-3.5 text-red-600 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2 text-xs sm:text-sm">
                    <p className="font-semibold text-slate-900 truncate">
                      <span className="text-slate-500 font-normal">
                        {t.bookings.pickupLabel}:{' '}
                      </span>
                      {b.pickupPoint}
                    </p>
                    <p className="font-semibold text-slate-900 truncate">
                      <span className="text-slate-500 font-normal">
                        {t.bookings.dropoffLabel}:{' '}
                      </span>
                      {b.dropoffPoint}
                    </p>
                  </div>
                </div>

                {/* Counterparty, Phone, Notes & Fee Summary */}
                <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <UserCheck className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      {isPassengerView
                        ? `${t.bookings.driverNameLabel}: ${b.driverDisplayName}`
                        : b.passengerDisplayName}
                    </span>
                    {isPassengerView && b.driverPhone && (
                      <a
                        href={`tel:${b.driverPhone}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold tabular-nums hover:bg-emerald-100"
                      >
                        <Phone className="w-3 h-3" aria-hidden="true" />
                        <span>{b.driverPhone}</span>
                      </a>
                    )}
                    {!isPassengerView && b.passengerPhone && (
                      <a
                        href={`tel:${b.passengerPhone}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold tabular-nums hover:bg-emerald-100"
                      >
                        <Phone className="w-3 h-3" aria-hidden="true" />
                        <span>{b.passengerPhone}</span>
                      </a>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums font-medium">
                      {getPaymentStatusText(b.paymentStatus, b.status)}
                      {b.paymentMethod ? ` · ${b.paymentMethod.toUpperCase()}` : ''}
                    </span>
                    {typeof b.platformFeeNpr === 'number' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {b.platformFeeNpr > 0
                            ? isPassengerView
                              ? `Fee: NPR ${b.platformFeeNpr} · Driver Net: NPR ${b.driverPayoutNpr ?? Math.max(0, b.totalContributionNpr - b.platformFeeNpr)}`
                              : `Driver Net: NPR ${b.driverPayoutNpr ?? Math.max(0, b.totalContributionNpr - b.platformFeeNpr)} (Fee: NPR ${b.platformFeeNpr})`
                            : '0% Fee'}
                        </span>
                      </>
                    )}
                  </div>

                  {b.passengerNotes && (
                    <p className="mt-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>“{b.passengerNotes}”</span>
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-2">
                  {canChat(b.status) && (
                    <button
                      type="button"
                      onClick={() => setOpenChatId(chatOpen ? null : b.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 h-10 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MessageSquare
                        className="w-3.5 h-3.5 text-red-600"
                        aria-hidden="true"
                      />
                      <span>
                        {chatOpen
                          ? t.bookings.closeChatBtn
                          : t.bookings.openChatBtn}
                      </span>
                    </button>
                  )}

                  {isPassengerView ? (
                    <>
                      {isCancellable && user && (
                        <button
                          type="button"
                          disabled={busyBookingId === b.id}
                          onClick={() =>
                            void runAction(b.id, () =>
                              cancelBooking(b, 'passenger', user.uid, actorName),
                            )
                          }
                          className="px-3.5 h-10 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-xl hover:bg-red-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.bookings.cancelBookingBtn}
                        </button>
                      )}

                      {b.status === 'completed' &&
                        (typeof b.ratingStars === 'number' ? (
                          <span className="inline-flex items-center gap-1 px-3 h-10 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl tabular-nums">
                            <Star
                              className="w-3.5 h-3.5 fill-amber-400 text-amber-500"
                              aria-hidden="true"
                            />
                            <span>
                              {t.rating.ratedBadgePrefix}: {b.ratingStars}/5
                            </span>
                          </span>
                        ) : (
                          onRateBooking && (
                            <button
                              type="button"
                              onClick={() => onRateBooking(b)}
                              className="inline-flex items-center gap-1.5 px-4 h-10 text-xs font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Star
                                className="w-3.5 h-3.5 fill-amber-300 text-amber-300"
                                aria-hidden="true"
                              />
                              <span>{t.rating.rateNowBtn}</span>
                            </button>
                          )
                        ))}
                    </>
                  ) : (
                    <>
                      {b.status === 'requested' && user && (() => {
                        const matchedTrip = driverTrips.find((tr) => tr.id === b.tripId);
                        const insufficientSeats =
                          matchedTrip != null &&
                          (matchedTrip.status !== 'open' ||
                            matchedTrip.remainingSeats < b.seatsRequested);

                        return (
                          <div className="flex flex-wrap items-center gap-2">
                            {insufficientSeats && matchedTrip && (
                              <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 tabular-nums">
                                {language === 'ne'
                                  ? `जम्मा ${matchedTrip.remainingSeats} सिट मात्र बाँकी छ (${b.seatsRequested} सिट स्वीकृत गर्न मिल्दैन)`
                                  : `Only ${matchedTrip.remainingSeats} seat(s) left — cannot confirm ${b.seatsRequested}`}
                              </span>
                            )}
                            <button
                              type="button"
                              disabled={busyBookingId === b.id || insufficientSeats}
                              onClick={() =>
                                void runAction(b.id, () =>
                                  confirmBookingRequest(b, user.uid, actorName),
                                )
                              }
                              className="px-4 h-10 text-xs font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.bookings.confirmBtn}
                            </button>
                            <button
                              type="button"
                              disabled={busyBookingId === b.id}
                              onClick={() =>
                                void runAction(b.id, () =>
                                  rejectBookingRequest(b, user.uid, actorName),
                                )
                              }
                              className="px-3.5 h-10 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.bookings.rejectBtn}
                            </button>
                          </div>
                        );
                      })()}

                      {b.status === 'confirmed' && user && (
                        <>
                          <button
                            type="button"
                            disabled={busyBookingId === b.id}
                            onClick={() =>
                              void runAction(b.id, () =>
                                completeBooking(b, user.uid, actorName),
                              )
                            }
                            className="px-4 h-10 text-xs font-bold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {t.rideFlow.reachedDestinationBtn}
                          </button>
                          <button
                            type="button"
                            disabled={busyBookingId === b.id}
                            onClick={() =>
                              void runAction(b.id, () =>
                                cancelBooking(b, 'driver', user.uid, actorName),
                              )
                            }
                            className="px-3.5 h-10 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-xl hover:bg-red-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {t.bookings.cancelBookingBtn}
                          </button>
                        </>
                      )}

                      {(b.status === 'confirmed' || b.status === 'completed') &&
                        b.paymentMethod === 'direct_cash' &&
                        b.paymentStatus === 'direct_cash_agreed' &&
                        user && (
                          <button
                            type="button"
                            disabled={busyBookingId === b.id}
                            onClick={() =>
                              void runAction(
                                b.id,
                                () => confirmDirectCashSettled(b, user.uid),
                                t.bookings.paymentStatusSettled,
                              )
                            }
                            className="px-4 h-10 text-xs font-bold text-white bg-emerald-700 rounded-xl hover:bg-emerald-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {t.bookings.confirmCashReceivedBtn}
                          </button>
                        )}
                    </>
                  )}

                  {onReportSafety && (
                    <button
                      type="button"
                      onClick={() =>
                        onReportSafety(b, isPassengerView ? 'passenger' : 'driver')
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 h-10 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ShieldAlert className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                      <span>{t.bookings.reportSafetyBtn}</span>
                    </button>
                  )}
                </div>

                {/* Passenger Settlement Options on Confirmed Booking */}
                {isPassengerView &&
                  b.status === 'confirmed' &&
                  b.paymentStatus === 'pending_phase7_payment' &&
                  user && (
                    <div className="mt-2 pt-4 border-t border-slate-200 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <CreditCard className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
                        <span>{t.bookings.chooseSettlementLabel}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busyBookingId === b.id}
                          onClick={() =>
                            void runAction(
                              b.id,
                              () => agreeDirectCashSettlement(b, user.uid),
                              t.bookings.paymentStatusDirectCash,
                            )
                          }
                          className="px-3.5 h-9 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.bookings.directCashBtn}
                        </button>

                        {(
                          [
                            { id: 'esewa', label: t.bookings.payEsewaBtn },
                            { id: 'khalti', label: t.bookings.payKhaltiBtn },
                            { id: 'connectips', label: t.bookings.payConnectIpsBtn },
                          ] as const
                        ).map((gw) => {
                          const cfg = providers.find((p) => p.id === gw.id);
                          const isEnabled = Boolean(cfg?.configured);
                          return (
                            <button
                              key={gw.id}
                              type="button"
                              disabled={busyBookingId === b.id || !isEnabled}
                              aria-disabled={!isEnabled}
                              title={
                                isEnabled
                                  ? gw.label
                                  : t.bookings.onlineGatewaysDisabledNotice
                              }
                              onClick={() => void handleGatewayPay(b, gw.id)}
                              className={`px-3.5 h-9 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                                isEnabled
                                  ? 'text-slate-700 bg-white border-slate-300 hover:bg-slate-100 cursor-pointer disabled:opacity-50'
                                  : 'text-slate-400 bg-slate-100 border-slate-200 cursor-not-allowed opacity-75'
                              }`}
                            >
                              {gw.label}
                              {!isEnabled ? ` (${t.bookings.gatewayDisabledBadge})` : ''}
                            </button>
                          );
                        })}
                      </div>
                      {!providers.some((p) => p.id !== 'direct_cash' && p.configured) && (
                        <p className="text-xs text-amber-800">
                          {t.bookings.onlineGatewaysDisabledNotice}
                        </p>
                      )}
                      <p className="text-xs text-slate-500">
                        {t.bookings.noWalletPolicyNote}
                      </p>
                    </div>
                  )}

                {chatOpen && <BookingChatPanel booking={b} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
