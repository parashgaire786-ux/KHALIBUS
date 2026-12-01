import { useMemo } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import {
  estimateNepalCorridorRoute,
  NEPAL_CITY_COORDINATES,
  NEPAL_TRUNK_LINKS,
  type NepalHubCoordinate,
} from '../../constants/nepalCorridors';
import { useLanguage } from '../../i18n/LanguageContext';

interface NepalCorridorMapProps {
  origin: string;
  destination: string;
  waypoints?: string[];
  isReturnTrip?: boolean;
  compact?: boolean;
}

const MIN_LNG = 80.0;
const MAX_LNG = 88.3;
const MIN_LAT = 26.2;
const MAX_LAT = 29.6;
const SVG_WIDTH = 640;
const SVG_HEIGHT = 240;
const PAD_X = 28;
const PAD_Y = 22;

function project(lat: number, lng: number): { x: number; y: number } {
  const xRatio = (lng - MIN_LNG) / (MAX_LNG - MIN_LNG);
  const yRatio = (MAX_LAT - lat) / (MAX_LAT - MIN_LAT);
  return {
    x: PAD_X + xRatio * (SVG_WIDTH - PAD_X * 2),
    y: PAD_Y + yRatio * (SVG_HEIGHT - PAD_Y * 2),
  };
}

export function NepalCorridorMap({
  origin,
  destination,
  waypoints = [],
  isReturnTrip = false,
  compact = false,
}: NepalCorridorMapProps) {
  const { t } = useLanguage();

  const estimate = useMemo(
    () => estimateNepalCorridorRoute(origin, destination, waypoints),
    [origin, destination, waypoints],
  );

  const hubById = useMemo(
    () => new Map(NEPAL_CITY_COORDINATES.map((h) => [h.id, h])),
    [],
  );

  const routeChain: NepalHubCoordinate[] = useMemo(() => {
    const pts: NepalHubCoordinate[] = [];
    if (estimate.originHub) pts.push(estimate.originHub);
    for (const wp of estimate.waypointHubs) {
      if (!pts.some((p) => p.id === wp.id)) pts.push(wp);
    }
    if (estimate.destinationHub) pts.push(estimate.destinationHub);
    return pts;
  }, [estimate]);

  const polylinePoints = useMemo(
    () =>
      routeChain
        .map((pt) => {
          const { x, y } = project(pt.lat, pt.lng);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' '),
    [routeChain],
  );

  const returnCurvePath = useMemo(() => {
    if (!isReturnTrip || !estimate.originHub || !estimate.destinationHub) {
      return null;
    }
    const p1 = project(estimate.originHub.lat, estimate.originHub.lng);
    const p2 = project(estimate.destinationHub.lat, estimate.destinationHub.lng);
    const midX = (p1.x + p2.x) / 2;
    const midY = Math.min(p1.y, p2.y) - 24;
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }, [isReturnTrip, estimate]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
          <Navigation className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
          <span>{t.corridorMap.heading}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
          {estimate.estimatedHighwayKm !== null ? (
            <>
              <span>
                {t.corridorMap.distanceLabel}: ~{estimate.estimatedHighwayKm} km
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.corridorMap.durationLabel}: ~{estimate.estimatedDurationLabel}
              </span>
            </>
          ) : (
            <span>{t.corridorMap.customCorridorLabel}</span>
          )}
        </div>
      </div>

      <div className="p-3 sm:p-4 bg-slate-50/40">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-label={`Nepal highway corridor map from ${origin} to ${destination}`}
          className={`w-full ${compact ? 'h-40' : 'h-48 sm:h-56'} select-none`}
        >
          {/* Subtle Nepal Territory Grid Frame */}
          <rect
            x="4"
            y="4"
            width={SVG_WIDTH - 8}
            height={SVG_HEIGHT - 8}
            rx="10"
            fill="#f8fafc"
            stroke="#e2e8f0"
            strokeWidth="1"
          />

          {/* Major Nepal Highway Backbone Links */}
          {NEPAL_TRUNK_LINKS.map(([aId, bId]) => {
            const a = hubById.get(aId);
            const b = hubById.get(bId);
            if (!a || !b) return null;
            const pA = project(a.lat, a.lng);
            const pB = project(b.lat, b.lng);
            return (
              <line
                key={`${aId}-${bId}`}
                x1={pA.x}
                y1={pA.y}
                x2={pB.x}
                y2={pB.y}
                stroke="#cbd5e1"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Baseline Nepal Hubs */}
          {NEPAL_CITY_COORDINATES.map((hub) => {
            const { x, y } = project(hub.lat, hub.lng);
            const isMajor =
              hub.id === 'kathmandu' ||
              hub.id === 'pokhara' ||
              hub.id === 'butwal' ||
              hub.id === 'biratnagar' ||
              hub.id === 'nepalgunj' ||
              hub.id === 'dhangadhi' ||
              hub.id === 'narayanghat';
            const inRoute = routeChain.some((r) => r.id === hub.id);

            return (
              <g key={hub.id}>
                <circle
                  cx={x}
                  cy={y}
                  r={inRoute ? 4.5 : isMajor ? 2.8 : 1.8}
                  fill={inRoute ? '#b91c1c' : '#94a3b8'}
                />
                {(isMajor || inRoute) && (
                  <text
                    x={x}
                    y={y - 7}
                    textAnchor="middle"
                    fontSize={inRoute ? '10' : '8.5'}
                    fontWeight={inRoute ? '700' : '500'}
                    fill={inRoute ? '#0f172a' : '#64748b'}
                  >
                    {hub.name}
                  </text>
                )}
              </g>
            );
          })}

          {/* Selected Corridor Route Path */}
          {routeChain.length >= 2 && (
            <polyline
              fill="none"
              stroke="#b91c1c"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {/* Return Trip Arc */}
          {returnCurvePath && (
            <path
              d={returnCurvePath}
              fill="none"
              stroke="#0f172a"
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />
          )}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-red-700 shrink-0" aria-hidden="true" />
            <span>
              {origin || '—'} → {destination || '—'}
              {waypoints.length > 0 ? ` (${waypoints.join(' · ')})` : ''}
            </span>
          </div>
          <span>{t.corridorMap.referenceNote}</span>
        </div>
      </div>
    </div>
  );
}
