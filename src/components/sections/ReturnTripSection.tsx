import { useState } from 'react';
import {
  RETURN_TRIP_OUTBOUND_STEPS,
  RETURN_TRIP_RETURN_HIGHLIGHT,
} from '../../constants/rfpData';
import { useLanguage } from '../../i18n/LanguageContext';
import { ResilientImage } from '../ui/ResilientImage';

const CORRIDOR_IMAGE_PATH =
  '/src/assets/images/butwal_kathmandu_corridor_1794849074683.jpg';

export function ReturnTripSection() {
  const { t, pick } = useLanguage();
  const [activeMode, setActiveMode] = useState<'outbound_cycle' | 'return_mechanics'>(
    'outbound_cycle',
  );

  const stages =
    activeMode === 'outbound_cycle'
      ? RETURN_TRIP_OUTBOUND_STEPS
      : RETURN_TRIP_RETURN_HIGHLIGHT;

  return (
    <section id="return-trips" className="bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              {t.returnTrip.sectionTitle}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {t.returnTrip.sectionLead}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Return trip matching view"
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'outbound_cycle'}
              onClick={() => setActiveMode('outbound_cycle')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === 'outbound_cycle'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.returnTrip.tabOutbound}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'return_mechanics'}
              onClick={() => setActiveMode('return_mechanics')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === 'return_mechanics'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.returnTrip.tabReturn}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
              <ResilientImage
                src={CORRIDOR_IMAGE_PATH}
                alt={t.returnTrip.imageAlt}
                className="w-full h-full object-cover"
                fallbackLabel="Butwal ↔ Kathmandu Corridor"
              />
            </div>
            <div className="p-6 sm:p-8 space-y-2">
              <p className="text-xs font-semibold text-red-700">
                {t.returnTrip.corridorCaption}
              </p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {t.returnTrip.corridorDetail}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
            <div className="divide-y divide-slate-200">
              {stages.map((stage) => (
                <div
                  key={stage.stepNumber}
                  className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6"
                >
                  <span className="font-mono text-sm font-semibold text-red-700 tabular-nums shrink-0 pt-0.5">
                    {stage.stepNumber}
                  </span>

                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900">
                        {pick(stage.title)}
                      </h3>
                      <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                        {pick(stage.routeSegment)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {pick(stage.description)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
