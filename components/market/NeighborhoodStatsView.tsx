// src/components/market/NeighborhoodStatsView.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import type { NeighborhoodDashboardData } from '@/lib/marketStats';
import {
  DomVelocityChart,
  NeighborhoodExplorerTable,
  PriceTrendChart,
  SupplyDemandChart,
} from '@/components/market/MarketCharts';
import AnimatedButton from '@/components/ui/AnimatedButton';
import GetInTouch from '@/components/GetInTouch';

function formatCad(val: number): string {
  if (!val || val <= 0) return '—';
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(val);
}

function formatCompactCad(val: number): string {
  if (!val || val <= 0) return '—';
  if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(2)}B`;
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `$${Math.round(val / 1_000)}K`;
  return `$${val.toLocaleString('en-CA')}`;
}

function DeltaPill({
  pct,
  suffix = '',
}: {
  pct: number | null;
  suffix?: string;
}) {
  if (pct === null || isNaN(pct)) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-neutral-100 text-neutral-500">
        — {suffix}
      </span>
    );
  }
  const isPos = pct > 0;
  const isZero = pct === 0;
  const color = isZero
    ? 'bg-neutral-100 text-neutral-600'
    : isPos
    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
    : 'bg-rose-50 text-rose-700 border border-rose-200/60';
  const sign = isPos ? '+' : '';

  return (
    <span
      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${color}`}
    >
      <span>{sign}{pct}%</span>
      {suffix && <span className="text-[10px] font-medium opacity-80">{suffix}</span>}
    </span>
  );
}

export default function NeighborhoodStatsView({
  data,
}: {
  data: NeighborhoodDashboardData;
}) {
  const { kpis, city, neighborhoodName, neighborhoodSlug } = data;

  const gaugePositionPct = Math.min(100, Math.max(0, (kpis.snlr / 100) * 100));

  // Reverse monthly series for chronological table ledger
  const recent12Reversed = [...data.monthlySeries].reverse().slice(0, 12);

  return (
    <main className="min-h-screen bg-[#FDFBF7] text-neutral-900 selection:bg-primary selection:text-white space-y-10 sm:space-y-14 pb-20">
      {/* 1. BREADCRUMBS & HERO SECTION */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto pt-28 lg:pt-36">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center flex-wrap gap-2 text-xs font-semibold text-neutral-500 mb-3 px-1"
        >
          <Link href="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <span className="text-neutral-300">/</span>
          <Link href="/market-stats" className="hover:text-primary transition-colors">
            Market Stats
          </Link>
          <span className="text-neutral-300">/</span>
          <Link
            href={`/market-stats/${city.slug}`}
            className="hover:text-primary transition-colors"
          >
            {city.label}
          </Link>
          <span className="text-neutral-300">/</span>
          <span className="text-neutral-900 font-bold">{neighborhoodName}</span>
        </nav>

        {/* Hero Card */}
        <div className="relative rounded-[2.5rem] overflow-hidden bg-neutral-950 text-white min-h-[380px] sm:min-h-[440px] flex items-center shadow-xl border border-neutral-800">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-45 scale-105 transition-transform duration-1000"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=80')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/35" />

          <div className="relative z-10 w-full p-6 sm:p-10 md:p-14 space-y-6 max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider text-neutral-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>LIVE MLS® ANALYTICS · {data.latestMonthLabel}</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight">
                {neighborhoodName} Real Estate Market Stats
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-neutral-300 leading-relaxed font-normal">
                Live MLS® real estate statistics for{' '}
                <strong>{neighborhoodName}</strong> ({city.label}, {city.region}) updated for{' '}
                <strong>{data.latestMonthLabel}</strong>. Current average residential sold price is{' '}
                <strong className="text-white">{formatCad(kpis.avgSoldPrice)}</strong> (median{' '}
                <strong className="text-white">{formatCad(kpis.medSoldPrice)}</strong>) across{' '}
                <strong className="text-white">{kpis.closedSales.toLocaleString()}</strong> closed transactions.
                Market balance: <strong>{kpis.marketCondition}</strong> with{' '}
                <strong className="text-white">{kpis.activeListingsNow.toLocaleString()}</strong> active properties.
              </p>
            </div>

            {/* Quick Action Navigation Pills */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={`/market-stats/${city.slug}`}
                className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold backdrop-blur-md border border-white/20 transition-all flex items-center gap-1.5"
              >
                <span>← All {city.label} Stats</span>
              </Link>
              <Link
                href={`/buy?city=${encodeURIComponent(city.apiCity)}`}
                className="px-4 py-2 rounded-full bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <span>Browse {city.label} Homes</span>
              </Link>
              <Link
                href="/contact"
                className="px-4 py-2 rounded-full bg-white text-neutral-900 hover:bg-neutral-100 text-xs font-bold transition-all"
              >
                Get Free Home Evaluation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MARKET BALANCE & HEADLINE KPIS */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2">
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
                <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                  Hyper-Local Snapshot · {neighborhoodName}
                </span>
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
                {neighborhoodName} Market Dynamics
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed max-w-2xl">
                In <strong>{data.latestMonthLabel}</strong>, residential sales in{' '}
                <strong>{neighborhoodName}</strong> averaged{' '}
                <strong className="text-neutral-900">{formatCad(kpis.avgSoldPrice)}</strong> with homes selling
                in an average of <strong className="text-neutral-900">{kpis.avgDom} days</strong>.
                With <strong>{kpis.activeListingsNow}</strong> active properties currently available, buyers and
                sellers are experiencing a <strong>{kpis.marketCondition.toLowerCase()}</strong> environment.
              </p>
            </div>

            {/* Market Temperature Meter Card */}
            <div className="lg:col-span-5 bg-[#F8F5EE] rounded-3xl p-6 sm:p-7 border border-neutral-200/80 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-600">
                  Market Balance Meter (SNLR)
                </span>
                <span className="text-lg font-black text-neutral-900">{kpis.snlr}%</span>
              </div>

              {/* Gradient Bar */}
              <div className="space-y-2">
                <div className="relative h-4 w-full rounded-full bg-gradient-to-r from-sky-500 via-amber-400 to-primary shadow-inner">
                  <div
                    style={{ left: `${gaugePositionPct}%` }}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white border-4 border-neutral-900 shadow-md transition-all"
                    title={`SNLR: ${kpis.snlr}%`}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                  <span>Buyer&apos;s (&lt;40%)</span>
                  <span>Balanced (40–60%)</span>
                  <span>Seller&apos;s (&gt;60%)</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-neutral-200/80 text-center">
                <div>
                  <span className="block text-[10px] font-bold uppercase text-neutral-400">
                    Months Supply
                  </span>
                  <span className="text-base font-extrabold text-neutral-900">
                    {kpis.moi > 0 ? `${kpis.moi} mo` : '—'}
                  </span>
                </div>
                <div className="border-x border-neutral-200/80">
                  <span className="block text-[10px] font-bold uppercase text-neutral-400">
                    Sold-to-List
                  </span>
                  <span className="text-base font-extrabold text-neutral-900">
                    {kpis.soldToListRatioPct ? `${kpis.soldToListRatioPct}%` : '—'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-neutral-400">
                    Active Homes
                  </span>
                  <span className="text-base font-extrabold text-neutral-900">
                    {kpis.activeListingsNow.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 6 KEY METRIC CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {/* Average Sold Price */}
            <div className="rounded-3xl bg-secondary text-white p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                  Average Sold Price
                </span>
                <span className="text-[11px] font-semibold text-neutral-400">
                  {data.latestMonthLabel}
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {formatCad(kpis.avgSoldPrice)}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                <span className="text-neutral-300">MoM Change</span>
                <DeltaPill pct={kpis.avgSoldMomPct} />
              </div>
            </div>

            {/* Median Sold Price */}
            <div className="rounded-3xl bg-[#F8F5EE] border border-neutral-200/80 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Median Sold Price
                </span>
                <span className="text-[11px] font-medium text-neutral-400">
                  50th Percentile
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                {formatCad(kpis.medSoldPrice)}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-neutral-200/80 text-xs">
                <span className="text-neutral-500">MoM Change</span>
                <DeltaPill pct={kpis.medSoldMomPct} />
              </div>
            </div>

            {/* Average Days on Market */}
            <div className="rounded-3xl bg-[#F8F5EE] border border-neutral-200/80 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Average Days on Market
                </span>
                <span className="text-[11px] font-medium text-neutral-400">
                  Selling Velocity
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                {kpis.avgDom > 0 ? `${kpis.avgDom} Days` : '—'}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-neutral-200/80 text-xs text-neutral-500">
                <span>Median DOM</span>
                <span className="font-bold text-neutral-900">
                  {kpis.medDom > 0 ? `${kpis.medDom} days` : '—'}
                </span>
              </div>
            </div>

            {/* Active Inventory */}
            <div className="rounded-3xl bg-[#F8F5EE] border border-neutral-200/80 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Active Listings Now
                </span>
                <span className="text-[11px] font-medium text-neutral-400">
                  Live Supply
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                {kpis.activeListingsNow.toLocaleString()}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-neutral-200/80 text-xs text-neutral-500">
                <span>Average Asking Price</span>
                <span className="font-bold text-neutral-900">
                  {formatCad(kpis.avgListPrice)}
                </span>
              </div>
            </div>

            {/* Closed Sales */}
            <div className="rounded-3xl bg-[#F8F5EE] border border-neutral-200/80 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Closed Transactions
                </span>
                <span className="text-[11px] font-medium text-neutral-400">
                  {data.latestMonthLabel}
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                {kpis.closedSales.toLocaleString()}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-neutral-200/80 text-xs text-neutral-500">
                <span>New Listings Added</span>
                <span className="font-bold text-neutral-900">
                  {kpis.newListings.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Sales Volume */}
            <div className="rounded-3xl bg-[#F8F5EE] border border-neutral-200/80 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Monthly Dollar Volume
                </span>
                <span className="text-[11px] font-medium text-neutral-400">
                  Closed Volume
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                {formatCompactCad(kpis.totalDollarVolume)}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-neutral-200/80 text-xs text-neutral-500">
                <span>Market Condition</span>
                <span className="font-bold text-primary">
                  {kpis.marketCondition}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HISTORICAL CHARTS */}
      {data.monthlySeries.length > 0 && (
        <section className="w-full px-4 md:px-8 max-w-7xl mx-auto space-y-8">
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
                <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                  Historical Price Trajectory
                </span>
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                {neighborhoodName} Price Appreciation Trends
              </h2>
              <p className="text-xs sm:text-sm text-neutral-500">
                Monthly average and median sold prices over time in {neighborhoodName}, {city.label}.
              </p>
            </div>
            <PriceTrendChart series={data.monthlySeries} scopeLabel={neighborhoodName} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 md:p-10 shadow-sm border border-neutral-200/60 space-y-5">
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                  Supply vs. Demand
                </span>
                <h3 className="text-2xl font-bold text-neutral-900 tracking-tight">
                  New Listings vs. Closed Sales
                </h3>
                <p className="text-xs text-neutral-500">
                  Monthly buyer demand versus new inventory entering {neighborhoodName}.
                </p>
              </div>
              <SupplyDemandChart series={data.monthlySeries} />
            </div>

            <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 md:p-10 shadow-sm border border-neutral-200/60 space-y-5">
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                  Market Velocity
                </span>
                <h3 className="text-2xl font-bold text-neutral-900 tracking-tight">
                  Days on Market Velocity
                </h3>
                <p className="text-xs text-neutral-500">
                  How fast homes are selling month-over-month in {neighborhoodName}.
                </p>
              </div>
              <DomVelocityChart series={data.monthlySeries} />
            </div>
          </div>
        </section>
      )}

      {/* 4. PROPERTY TYPES IN THIS NEIGHBOURHOOD */}
      {data.propertyTypes.length > 0 && (
        <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
                <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                  Structure Breakdown
                </span>
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                Statistics by Property Type in {neighborhoodName}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-500">
                Trailing 12-month sold prices, active asking prices, and market share by housing type.
              </p>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-neutral-200/80">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#F8F5EE] text-neutral-600 text-[11px] uppercase tracking-wider border-b border-neutral-200/80">
                    <th scope="col" className="py-3.5 px-4 font-bold">Property Type</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Avg Sold Price</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Median Sold</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Avg Active List</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Sold (12M)</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Active Now</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Avg DOM</th>
                    <th scope="col" className="py-3.5 px-4 font-bold w-36">Sales Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 bg-white">
                  {data.propertyTypes.map((pt) => (
                    <tr key={pt.type} className="hover:bg-[#F8F5EE]/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-neutral-900">{pt.label}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-neutral-900">
                        {formatCad(pt.avgSoldPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-700 font-medium">
                        {formatCad(pt.medSoldPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-600">
                        {formatCad(pt.avgListPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-neutral-800">
                        {pt.soldCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-emerald-700">
                        {pt.activeCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-600">
                        {pt.avgDom > 0 ? `${pt.avgDom}d` : '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${Math.min(100, pt.sharePct)}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold text-neutral-600 w-10 text-right">
                            {pt.sharePct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 5. MONTHLY HISTORICAL LEDGER */}
      {recent12Reversed.length > 0 && (
        <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
                <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                  Historical Ledger
                </span>
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                Month-by-Month History in {neighborhoodName}
              </h2>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-neutral-200/80">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#F8F5EE] text-neutral-600 text-[11px] uppercase tracking-wider border-b border-neutral-200/80">
                    <th scope="col" className="py-3.5 px-4 font-bold">Month</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Avg Sold</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Median Sold</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">MoM %</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Sold</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">New</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Active</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">SNLR</th>
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Avg DOM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 bg-white">
                  {recent12Reversed.map((m) => (
                    <tr key={m.month} className="hover:bg-[#F8F5EE]/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-neutral-900">{m.label}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-neutral-900">
                        {formatCad(m.avgSoldPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-700 font-medium">
                        {formatCad(m.medSoldPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <DeltaPill pct={m.momPriceChangePct} />
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-neutral-800">
                        {m.closedCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-700">
                        {m.newCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right text-emerald-700 font-semibold">
                        {m.availableCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-neutral-800">
                        {m.snlr > 0 ? `${m.snlr}%` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-600">
                        {m.avgDom > 0 ? `${m.avgDom}d` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 6. SISTER NEIGHBOURHOODS IN THIS CITY */}
      {data.sisterNeighborhoods.length > 0 && (
        <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60">
            <NeighborhoodExplorerTable
              neighborhoods={data.sisterNeighborhoods}
              scopeLabel={`Other ${city.label}`}
              citySlug={city.slug}
            />
          </div>
        </section>
      )}

      {/* 8. CONTACT SECTION */}
      <GetInTouch />
    </main>
  );
}

