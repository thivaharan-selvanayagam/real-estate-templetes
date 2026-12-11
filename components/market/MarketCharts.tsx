// src/components/market/MarketCharts.tsx
'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type { MonthlyStatPoint, NeighborhoodStatRow } from '@/lib/marketStats';
import { slugifyNeighborhood } from '@/lib/slugUtils';

function formatCompactCad(val: number): string {
  if (!val || val <= 0) return '—';
  if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(2)}B`;
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `$${Math.round(val / 1_000)}K`;
  return `$${val.toLocaleString('en-CA')}`;
}

function formatFullCad(val: number): string {
  if (!val || val <= 0) return '—';
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(val);
}

// ============================================================================
// 1. INTERACTIVE PRICE TRENDS CHART (Average Sold vs Median Sold vs Avg List)
// ============================================================================
export function PriceTrendChart({
  series,
  scopeLabel,
}: {
  series: MonthlyStatPoint[];
  scopeLabel: string;
}) {
  const [range, setRange] = useState<12 | 24>(12);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const visible = useMemo(() => series.slice(-range), [series, range]);

  if (visible.length < 2) {
    return (
      <div className="rounded-3xl bg-[#F8F5EE] p-10 text-center text-sm text-neutral-500">
        Insufficient monthly price history available for {scopeLabel}.
      </div>
    );
  }

  const allValues = visible
    .flatMap((d) => [d.avgSoldPrice, d.medSoldPrice, d.avgListPrice])
    .filter((v) => v > 0);
  const minVal = Math.min(...allValues) * 0.92;
  const maxVal = Math.max(...allValues) * 1.06;
  const span = Math.max(1, maxVal - minVal);

  const W = 860;
  const H = 310;
  const padL = 68;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const getX = (i: number) => padL + (i / (visible.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - ((val - minVal) / span) * plotH;

  const buildPath = (getter: (p: MonthlyStatPoint) => number) =>
    visible
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(getter(p)).toFixed(1)}`)
      .join(' ');

  const avgSoldPath = buildPath((p) => p.avgSoldPrice);
  const medSoldPath = buildPath((p) => p.medSoldPrice);
  const avgListPath = buildPath((p) => p.avgListPrice || p.avgSoldPrice);

  const areaPath = `${avgSoldPath} L ${getX(visible.length - 1).toFixed(1)} ${(padT + plotH).toFixed(
    1
  )} L ${getX(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minVal + span * t);
  const activePoint = hoverIdx !== null ? visible[hoverIdx] : visible[visible.length - 1];

  return (
    <div className="space-y-5">
      {/* Controls & Live Legend Readout */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-primary inline-block" />
            <span className="text-neutral-600">Avg Sold:</span>
            <span className="font-extrabold text-neutral-900">
              {formatFullCad(activePoint.avgSoldPrice)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-secondary inline-block" />
            <span className="text-neutral-600">Median Sold:</span>
            <span className="font-extrabold text-neutral-900">
              {formatFullCad(activePoint.medSoldPrice)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-500 inline-block" />
            <span className="text-neutral-600">Avg List:</span>
            <span className="font-bold text-neutral-700">
              {formatFullCad(activePoint.avgListPrice)}
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F8F5EE] text-neutral-700 font-bold">
            {activePoint.label}
          </span>
        </div>

        {series.length > 12 && (
          <div className="inline-flex rounded-full bg-[#F8F5EE] p-1 border border-neutral-200/80 self-start sm:self-auto">
            {([12, 24] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRange(r);
                  setHoverIdx(null);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  range === r
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {r} Months
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SVG Interactive Chart */}
      <div className="w-full overflow-x-auto rounded-3xl bg-[#F8F5EE]/70 border border-neutral-200/70 p-3 sm:p-5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto min-w-[560px] select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="soldPriceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ee1d23" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#ee1d23" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines & Y-Axis Labels */}
          {yTicks.map((val, idx) => {
            const y = getY(val);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={y}
                  y2={y}
                  stroke="#e5e5e5"
                  strokeDasharray="4 4"
                />
                <text
                  x={padL - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-neutral-500 text-[11px] font-semibold"
                >
                  {formatCompactCad(val)}
                </text>
              </g>
            );
          })}

          {/* Area under Avg Sold */}
          <path d={areaPath} fill="url(#soldPriceGrad)" />

          {/* Avg List Price Dashed Line */}
          <path
            d={avgListPath}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
            strokeDasharray="5 5"
          />

          {/* Median Sold Line */}
          <path
            d={medSoldPath}
            fill="none"
            stroke="#3e3e3f"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Avg Sold Primary Line */}
          <path
            d={avgSoldPath}
            fill="none"
            stroke="#ee1d23"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Hover Guideline & Data Points */}
          {visible.map((p, i) => {
            const x = getX(i);
            const showLabel =
              visible.length <= 12
                ? true
                : i % 2 === 0 || i === visible.length - 1;
            const isHovered = hoverIdx === i;

            return (
              <g key={p.month}>
                {isHovered && (
                  <line
                    x1={x}
                    x2={x}
                    y1={padT}
                    y2={padT + plotH}
                    stroke="#ee1d23"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                )}

                <circle
                  cx={x}
                  cy={getY(p.avgSoldPrice)}
                  r={isHovered ? 5.5 : 3.2}
                  fill="#ee1d23"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <circle
                  cx={x}
                  cy={getY(p.medSoldPrice)}
                  r={isHovered ? 4.5 : 2.5}
                  fill="#3e3e3f"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />

                {showLabel && (
                  <text
                    x={x}
                    y={H - 12}
                    textAnchor="middle"
                    className={`text-[10px] font-semibold ${
                      isHovered ? 'fill-primary font-bold' : 'fill-neutral-500'
                    }`}
                  >
                    {p.shortLabel}
                  </text>
                )}

                {/* Invisible Hover Column */}
                <rect
                  x={x - plotW / visible.length / 2}
                  y={padT}
                  width={plotW / visible.length}
                  height={plotH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// ============================================================================
// 2. SUPPLY VS DEMAND CHART (New Listings vs Closed Sales + Active Inventory)
// ============================================================================
export function SupplyDemandChart({ series }: { series: MonthlyStatPoint[] }) {
  const visible = useMemo(() => series.slice(-12), [series]);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (visible.length < 2) return null;

  const maxBars = Math.max(
    1,
    ...visible.flatMap((d) => [d.newCount, d.closedCount])
  ) * 1.15;
  const maxActive = Math.max(1, ...visible.map((d) => d.availableCount)) * 1.1;

  const W = 860;
  const H = 290;
  const padL = 52;
  const padR = 52;
  const padT = 20;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const slotW = plotW / visible.length;
  const barW = Math.min(16, slotW * 0.32);

  const getYBar = (v: number) => padT + plotH - (v / maxBars) * plotH;
  const getYActive = (v: number) => padT + plotH - (v / maxActive) * plotH;

  const activeLinePath = visible
    .map((p, i) => {
      const cx = padL + i * slotW + slotW / 2;
      return `${i === 0 ? 'M' : 'L'} ${cx.toFixed(1)} ${getYActive(p.availableCount).toFixed(1)}`;
    })
    .join(' ');

  const current = hoverIdx !== null ? visible[hoverIdx] : visible[visible.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-neutral-800 inline-block" />
            New Listings: <strong className="text-neutral-900">{current.newCount.toLocaleString()}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-primary inline-block" />
            Closed Sales: <strong className="text-neutral-900">{current.closedCount.toLocaleString()}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-1 rounded-full bg-emerald-600 inline-block" />
            Active Supply: <strong className="text-neutral-900">{current.availableCount.toLocaleString()}</strong>
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#F8F5EE] text-neutral-700 font-bold">
          {current.label}
        </span>
      </div>

      <div className="w-full overflow-x-auto rounded-3xl bg-[#F8F5EE]/70 border border-neutral-200/70 p-3 sm:p-5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto min-w-[540px] select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {[0, 0.5, 1].map((t, idx) => {
            const y = padT + plotH - t * plotH;
            return (
              <g key={idx}>
                <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e5e5e5" strokeDasharray="4 4" />
                <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-neutral-500 text-[10px] font-semibold">
                  {Math.round(maxBars * t).toLocaleString()}
                </text>
                <text x={W - padR + 8} y={y + 4} textAnchor="start" className="fill-emerald-700 text-[10px] font-semibold">
                  {Math.round(maxActive * t).toLocaleString()}
                </text>
              </g>
            );
          })}

          {visible.map((p, i) => {
            const cx = padL + i * slotW + slotW / 2;
            const yNew = getYBar(p.newCount);
            const ySold = getYBar(p.closedCount);
            const isHovered = hoverIdx === i;

            return (
              <g key={p.month} onMouseEnter={() => setHoverIdx(i)} className="cursor-pointer">
                {isHovered && (
                  <rect
                    x={padL + i * slotW + 2}
                    y={padT}
                    width={slotW - 4}
                    height={plotH}
                    rx={8}
                    fill="#000000"
                    fillOpacity="0.04"
                  />
                )}
                {/* New Listings Bar */}
                <rect
                  x={cx - barW - 1.5}
                  y={yNew}
                  width={barW}
                  height={Math.max(2, padT + plotH - yNew)}
                  rx={4}
                  fill="#262626"
                />
                {/* Closed Sales Bar */}
                <rect
                  x={cx + 1.5}
                  y={ySold}
                  width={barW}
                  height={Math.max(2, padT + plotH - ySold)}
                  rx={4}
                  fill="#ee1d23"
                />
                <text
                  x={cx}
                  y={H - 12}
                  textAnchor="middle"
                  className={`text-[10px] font-semibold ${
                    isHovered ? 'fill-primary font-bold' : 'fill-neutral-500'
                  }`}
                >
                  {p.shortLabel}
                </text>
              </g>
            );
          })}

          {/* Active Inventory Trend Line */}
          <path
            d={activeLinePath}
            fill="none"
            stroke="#059669"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {visible.map((p, i) => {
            const cx = padL + i * slotW + slotW / 2;
            return (
              <circle
                key={`act-${p.month}`}
                cx={cx}
                cy={getYActive(p.availableCount)}
                r={hoverIdx === i ? 4.5 : 3}
                fill="#059669"
                stroke="#ffffff"
                strokeWidth="1.2"
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// ============================================================================
// 3. DAYS ON MARKET & ABSORPTION VELOCITY CHART
// ============================================================================
export function DomVelocityChart({ series }: { series: MonthlyStatPoint[] }) {
  const visible = useMemo(() => series.slice(-12), [series]);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (visible.length < 2) return null;

  const maxDom = Math.max(20, ...visible.flatMap((d) => [d.avgDom, d.medDom])) * 1.2;

  const W = 860;
  const H = 260;
  const padL = 48;
  const padR = 24;
  const padT = 20;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const getX = (i: number) => padL + (i / (visible.length - 1)) * plotW;
  const getY = (v: number) => padT + plotH - (v / maxDom) * plotH;

  const avgPath = visible
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.avgDom).toFixed(1)}`)
    .join(' ');
  const medPath = visible
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.medDom).toFixed(1)}`)
    .join(' ');

  const current = hoverIdx !== null ? visible[hoverIdx] : visible[visible.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-primary inline-block" />
            Average DOM: <strong className="text-neutral-900">{current.avgDom} days</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-secondary inline-block" />
            Median DOM: <strong className="text-neutral-900">{current.medDom} days</strong>
          </span>
          <span className="flex items-center gap-1.5 text-neutral-600">
            SNLR: <strong className="text-neutral-900">{current.snlr}%</strong>
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#F8F5EE] text-neutral-700 font-bold">
          {current.label}
        </span>
      </div>

      <div className="w-full overflow-x-auto rounded-3xl bg-[#F8F5EE]/70 border border-neutral-200/70 p-3 sm:p-5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto min-w-[540px] select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {[0, 0.5, 1].map((t, idx) => {
            const y = padT + plotH - t * plotH;
            return (
              <g key={idx}>
                <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#e5e5e5" strokeDasharray="4 4" />
                <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-neutral-500 text-[10px] font-semibold">
                  {Math.round(maxDom * t)}d
                </text>
              </g>
            );
          })}

          <path d={medPath} fill="none" stroke="#3e3e3f" strokeWidth="2.3" strokeDasharray="5 4" />
          <path d={avgPath} fill="none" stroke="#ee1d23" strokeWidth="3" strokeLinecap="round" />

          {visible.map((p, i) => {
            const x = getX(i);
            const isHovered = hoverIdx === i;
            return (
              <g key={p.month}>
                <circle cx={x} cy={getY(p.avgDom)} r={isHovered ? 5 : 3.2} fill="#ee1d23" stroke="#fff" strokeWidth="1.4" />
                <circle cx={x} cy={getY(p.medDom)} r={isHovered ? 4.5 : 2.5} fill="#3e3e3f" stroke="#fff" strokeWidth="1.2" />
                <text
                  x={x}
                  y={H - 10}
                  textAnchor="middle"
                  className={`text-[10px] font-semibold ${isHovered ? 'fill-primary font-bold' : 'fill-neutral-500'}`}
                >
                  {p.shortLabel}
                </text>
                <rect
                  x={x - plotW / visible.length / 2}
                  y={padT}
                  width={plotW / visible.length}
                  height={plotH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// ============================================================================
// 4. INTERACTIVE NEIGHBOURHOOD BREAKDOWN TABLE (Search + Sort + Expand)
// ============================================================================
type HoodSortKey = 'soldCount' | 'avgSoldPrice' | 'medSoldPrice' | 'activeCount' | 'avgDom';

export function NeighborhoodExplorerTable({
  neighborhoods,
  scopeLabel,
  citySlug,
}: {
  neighborhoods: NeighborhoodStatRow[];
  scopeLabel: string;
  citySlug?: string;
}) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<HoodSortKey>('soldCount');
  const [sortAsc, setSortAsc] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? neighborhoods.filter((n) => n.neighborhood.toLowerCase().includes(q))
      : neighborhoods;

    return [...base].sort((a, b) => {
      const diff = (a[sortBy] || 0) - (b[sortBy] || 0);
      return sortAsc ? diff : -diff;
    });
  }, [neighborhoods, query, sortBy, sortAsc]);

  const displayed = showAll ? filtered : filtered.slice(0, 15);

  const handleSort = (key: HoodSortKey) => {
    if (sortBy === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(key);
      setSortAsc(false);
    }
  };

  if (neighborhoods.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2">
            <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
            <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
              Hyper-Local Breakdown
            </span>
            <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
            {scopeLabel} Neighbourhood Statistics
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500">
            Trailing 12-month MLS® sold performance and current active inventory across {neighborhoods.length} neighbourhoods.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search neighbourhood..."
            className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F5EE] text-sm text-neutral-900 border border-neutral-200/80 focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-neutral-200/80">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-[#F8F5EE] text-neutral-600 text-[11px] uppercase tracking-wider border-b border-neutral-200/80">
              <th className="py-3.5 px-4 font-bold">Neighbourhood</th>
              <th className="py-3.5 px-4 font-bold text-right">
                <button type="button" onClick={() => handleSort('avgSoldPrice')} className="hover:text-primary font-bold">
                  Avg Sold {sortBy === 'avgSoldPrice' ? (sortAsc ? '↑' : '↓') : ''}
                </button>
              </th>
              <th className="py-3.5 px-4 font-bold text-right">
                <button type="button" onClick={() => handleSort('medSoldPrice')} className="hover:text-primary font-bold">
                  Median Sold {sortBy === 'medSoldPrice' ? (sortAsc ? '↑' : '↓') : ''}
                </button>
              </th>
              <th className="py-3.5 px-4 font-bold text-right">
                <button type="button" onClick={() => handleSort('soldCount')} className="hover:text-primary font-bold">
                  Sold (12M) {sortBy === 'soldCount' ? (sortAsc ? '↑' : '↓') : ''}
                </button>
              </th>
              <th className="py-3.5 px-4 font-bold text-right">
                <button type="button" onClick={() => handleSort('activeCount')} className="hover:text-primary font-bold">
                  Active Now {sortBy === 'activeCount' ? (sortAsc ? '↑' : '↓') : ''}
                </button>
              </th>
              <th className="py-3.5 px-4 font-bold text-right">
                <button type="button" onClick={() => handleSort('avgDom')} className="hover:text-primary font-bold">
                  Avg DOM {sortBy === 'avgDom' ? (sortAsc ? '↑' : '↓') : ''}
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 bg-white">
            {displayed.map((n) => (
              <tr key={n.neighborhood} className="hover:bg-[#F8F5EE]/50 transition-colors group">
                <td className="py-3.5 px-4 font-bold text-neutral-900">
                  {citySlug ? (
                    <Link
                      href={`/market-stats/${citySlug}/${slugifyNeighborhood(n.neighborhood)}`}
                      className="text-neutral-900 hover:text-primary transition-colors inline-flex items-center gap-1.5"
                    >
                      <span className="underline-offset-2 hover:underline">{n.neighborhood}</span>
                      <span className="text-primary text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                        →
                      </span>
                    </Link>
                  ) : (
                    n.neighborhood
                  )}
                </td>
                <td className="py-3.5 px-4 text-right font-bold text-neutral-900">
                  {formatFullCad(n.avgSoldPrice)}
                </td>
                <td className="py-3.5 px-4 text-right text-neutral-700 font-medium">
                  {formatFullCad(n.medSoldPrice)}
                </td>
                <td className="py-3.5 px-4 text-right font-semibold text-neutral-800">
                  {n.soldCount.toLocaleString()}
                </td>
                <td className="py-3.5 px-4 text-right font-semibold text-emerald-700">
                  {n.activeCount.toLocaleString()}
                </td>
                <td className="py-3.5 px-4 text-right text-neutral-600 font-medium">
                  {n.avgDom > 0 ? `${n.avgDom}d` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length > 15 && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="px-6 py-2.5 rounded-full bg-[#F8F5EE] hover:bg-primary hover:text-white text-neutral-800 text-xs font-bold transition-colors border border-neutral-200"
          >
            {showAll
              ? 'Show Top 15 Neighbourhoods'
              : `View All ${filtered.length} Neighbourhoods`}
          </button>
        </div>
      )}
    </div>
  );
}
