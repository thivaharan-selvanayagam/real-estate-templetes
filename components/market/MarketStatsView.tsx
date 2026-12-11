// src/components/market/MarketStatsView.tsx
import React from 'react';
import Link from 'next/link';
import { brand } from '@/config/brand';
import { MarketDashboardData, MARKET_CITIES } from '@/lib/marketStats';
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
    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
    : 'bg-rose-50 text-rose-700 border border-rose-200/70';

  const arrow = isZero ? '•' : isPos ? '↑' : '↓';
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${color}`}>
      <span>{arrow}</span>
      <span>
        {Math.abs(pct).toFixed(1)}%{suffix ? ` ${suffix}` : ''}
      </span>
    </span>
  );
}

export default function MarketStatsView({ data }: { data: MarketDashboardData }) {
  const { kpis } = data;

  // Clamp SNLR gauge needle between 4% and 96%
  const gaugePositionPct = Math.min(96, Math.max(4, kpis.snlr || 50));

  const conditionBadgeStyle =
    kpis.marketCondition === "Seller's Market"
      ? 'bg-primary text-white'
      : kpis.marketCondition === "Buyer's Market"
      ? 'bg-sky-600 text-white'
      : 'bg-amber-500 text-white';

  const recent12Reversed = [...data.monthlySeries].slice(-12).reverse();

  const canonicalUrl = `https://realthergroup.com/market-stats/${data.selectedSlug}`;

  // Structured JSON-LD Schemas for Search Engines (Google / Bing / AI Overviews)
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://realthergroup.com',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Sell',
        item: 'https://realthergroup.com/sell',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Market Stats',
        item: 'https://realthergroup.com/market-stats/toronto',
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: `${data.scopeLabel} Real Estate Market Report`,
        item: canonicalUrl,
      },
    ],
  };

  const realEstateAgentSchema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    '@id': 'https://realthergroup.com/#organization',
    name: brand.siteName,
    alternateName: `${brand.siteName} Real Estate Advisory`,
    url: 'https://realthergroup.com',
    telephone: brand.agent.phone,
    email: brand.agent.email,
    parentOrganization: {
      '@type': 'RealEstateAgent',
      name: brand.brokerage,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: brand.address.street,
      addressLocality: brand.address.city,
      addressRegion: brand.address.region,
      postalCode: brand.address.postal,
      addressCountry: brand.address.country,
    },
    areaServed: [
      'Toronto',
      'Mississauga',
      'Brampton',
      'Vaughan',
      'Markham',
      'Whitchurch-Stouffville',
      'Pickering',
      'Ajax',
      'Oshawa',
      'Greater Toronto Area',
    ],
  };

  const datasetSchema = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: `${data.scopeLabel} Real Estate Market Statistics Dataset (${data.latestMonthLabel})`,
    description: `Official MLS® housing statistics for ${data.scopeLabel}, Ontario. Average sold price of ${formatCad(kpis.avgSoldPrice)}, median price of ${formatCad(kpis.medSoldPrice)}, active inventory of ${kpis.activeListingsNow.toLocaleString()} properties, and ${kpis.avgDom} average days on market.`,
    url: canonicalUrl,
    temporalCoverage: data.latestMonthLabel,
    spatialCoverage: {
      '@type': 'Place',
      name: `${data.scopeLabel}, Ontario, Canada`,
    },
    creator: {
      '@type': 'Person',
      name: brand.agent.name,
      jobTitle: brand.agent.title,
      worksFor: {
        '@type': 'Organization',
        name: brand.brokerage,
      },
    },
    provider: {
      '@type': 'Organization',
      name: 'Repliers Real Estate MLS® Integration',
      url: 'https://repliers.io',
    },
  };

  const faqItems = [
    {
      q: `What is the average home price in ${data.scopeLabel}?`,
      a: `In ${data.latestMonthLabel}, the average residential sold price in ${data.scopeLabel} was ${formatCad(kpis.avgSoldPrice)}, with a median sold price of ${formatCad(kpis.medSoldPrice)}. This is calculated across ${kpis.closedSales.toLocaleString()} closed MLS® transactions totalling ${formatCompactCad(kpis.totalDollarVolume)} in sales volume.`,
    },
    {
      q: `Is ${data.scopeLabel} currently a buyer's or seller's market?`,
      a: `${data.scopeLabel} is currently classified as a ${kpis.marketCondition} with a Sales-to-New-Listings Ratio (SNLR) of ${kpis.snlr}% and ${kpis.moi} months of inventory (MOI). Real estate industry standards define an SNLR above 60% as a seller's market, 40% to 60% as a balanced market, and below 40% as a buyer's market.`,
    },
    {
      q: `How long do properties take to sell in ${data.scopeLabel}?`,
      a: `During ${data.latestMonthLabel}, residential properties in ${data.scopeLabel} spent an average of ${kpis.avgDom} days on market (DOM) and a median of ${kpis.medDom} days before securing a firm buyer.`,
    },
    {
      q: `How much housing inventory is available in ${data.scopeLabel}?`,
      a: `There are currently ${kpis.activeListingsNow.toLocaleString()} active MLS® listings available for purchase in ${data.scopeLabel}, with ${kpis.newListings.toLocaleString()} new properties listed during ${data.latestMonthLabel}.`,
    },
    {
      q: `Which GTA cities are tracked in this market analysis report?`,
      a: `This real estate analytics dashboard provides real-time MLS® statistics for 9 Greater Toronto Area municipalities: Mississauga, Brampton, Vaughan, Toronto, Markham, Whitchurch-Stouffville, Pickering, Ajax, and Oshawa, along with aggregate GTA benchmarks.`,
    },
  ];

  const faqPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <main className="w-full bg-[#F8F5EE] min-h-screen pb-16 space-y-8 md:space-y-12">
      {/* 1. INTERIOR HERO BANNER */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto pt-28 lg:pt-36">
        {/* Search Engine Structured Data Injection (JSON-LD) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              breadcrumbSchema,
              realEstateAgentSchema,
              datasetSchema,
              faqPageSchema,
            ]),
          }}
        />
        <div className="relative rounded-[2.5rem] overflow-hidden min-h-[480px] md:min-h-[560px] flex flex-col justify-between pt-12 sm:pt-14 md:pt-16 px-6 pb-8 sm:px-10 md:px-14 md:pb-12 text-white shadow-lg bg-neutral-900">
          <img
            src={brand.images.hero}
            alt={`${data.scopeLabel} Real Estate Market Statistics`}
            className="absolute inset-0 w-full h-full object-cover object-top opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/25" />

          <div className="relative z-10 text-center my-auto py-4 max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 bg-black/45 backdrop-blur-md border border-white/15 px-4 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold tracking-wider uppercase text-neutral-100">
                Live MLS® Analytics · {data.latestMonthLabel}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.08]">
              {data.scopeLabel} Real Estate Market Stats
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-neutral-200 font-normal leading-relaxed max-w-3xl mx-auto">
              Live MLS® real estate statistics for <strong>{data.scopeLabel}</strong> updated for{' '}
              <strong>{data.latestMonthLabel}</strong>. The current average residential sold price is{' '}
              <strong className="text-white">{formatCad(kpis.avgSoldPrice)}</strong> (median {formatCad(kpis.medSoldPrice)}) across{' '}
              {kpis.closedSales.toLocaleString()} closed transactions, with properties selling in an average of{' '}
              <strong className="text-white">{kpis.avgDom} days</strong>. Market balance:{' '}
              <strong className="text-emerald-300">{kpis.marketCondition}</strong> ({kpis.snlr}% SNLR) with{' '}
              {kpis.activeListingsNow.toLocaleString()} active properties.
            </p>
          </div>

          {/* Quick Snapshot Strip for Answer Engine & Fast Scan */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 px-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 text-center my-2 max-w-4xl mx-auto w-full">
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-neutral-300">Avg Sold Price</div>
              <div className="text-base sm:text-lg font-extrabold text-white">{formatCad(kpis.avgSoldPrice)}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-neutral-300">Median Sold</div>
              <div className="text-base sm:text-lg font-extrabold text-white">{formatCad(kpis.medSoldPrice)}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-neutral-300">Market Speed</div>
              <div className="text-base sm:text-lg font-extrabold text-white">{kpis.avgDom} Days Avg</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-neutral-300">Active Supply</div>
              <div className="text-base sm:text-lg font-extrabold text-white">{kpis.activeListingsNow.toLocaleString()} Homes</div>
            </div>
          </div>

          {/* Breadcrumbs Bar */}
          <nav
            aria-label="Breadcrumb"
            className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/20 text-xs md:text-sm font-medium"
          >
            <ol className="flex items-center gap-2 list-none p-0 m-0">
              <li>
                <Link href="/" className="hover:text-primary transition-colors text-white/80">
                  Home
                </Link>
              </li>
              <li className="text-primary font-bold" aria-hidden="true">•</li>
              <li>
                <Link href="/sell" className="hover:text-primary transition-colors text-white/80">
                  Sell
                </Link>
              </li>
              <li className="text-primary font-bold" aria-hidden="true">•</li>
              <li>
                <Link href="/market-stats/toronto" className="hover:text-primary transition-colors text-white/80">
                  Market Stats
                </Link>
              </li>
              <li className="text-primary font-bold" aria-hidden="true">•</li>
              <li className="text-white font-semibold" aria-current="page">
                {data.scopeLabel}
              </li>
            </ol>

            <p className="text-neutral-200 tracking-wide font-semibold text-center sm:text-right m-0">
              {data.regionLabel} · Powered by Repliers MLS®
            </p>
          </nav>
        </div>
      </section>

      {/* 2. CITY SELECTOR PILL BAR (9 GTA CITIES + ALL GTA OVERVIEW) */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
        <div className="bg-white rounded-[2rem] p-4 sm:p-5 shadow-sm border border-neutral-200/70 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-400">
              Select Municipality (9 GTA Markets)
            </span>
            <span className="text-[11px] font-semibold text-neutral-500">
              Reporting Period: <strong className="text-neutral-800">{data.latestMonthLabel}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/market-stats/all"
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                data.selectedSlug === 'all'
                  ? 'bg-primary text-white shadow-md'
                  : 'bg-[#F8F5EE] text-neutral-700 hover:bg-neutral-200/70'
              }`}
            >
              All 9 GTA Cities
            </Link>

            {MARKET_CITIES.map((city) => {
              const isSelected = data.selectedSlug === city.slug;
              return (
                <Link
                  key={city.slug}
                  href={`/market-stats/${city.slug}`}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    isSelected
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-[#F8F5EE] text-neutral-700 hover:bg-neutral-200/70'
                  }`}
                >
                  {city.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. MARKET TEMPERATURE GAUGE & EXECUTIVE SUMMARY (Valery-Inspired) */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Executive Commentary */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`text-xs font-extrabold uppercase tracking-wider px-4 py-1.5 rounded-full shadow-sm ${conditionBadgeStyle}`}>
                  {kpis.marketCondition}
                </span>
                <span className="text-xs font-bold text-neutral-500">
                  SNLR: <strong className="text-neutral-900">{kpis.snlr}%</strong> · Inventory:{' '}
                  <strong className="text-neutral-900">{kpis.moi} Months</strong>
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-neutral-900 tracking-tight leading-tight">
                {data.scopeLabel} Housing Market Overview
              </h2>

              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                In <strong>{data.latestMonthLabel}</strong>, residential properties in{' '}
                <strong>{data.scopeLabel}</strong> recorded an average sold price of{' '}
                <strong className="text-neutral-900">{formatCad(kpis.avgSoldPrice)}</strong> (median{' '}
                <strong className="text-neutral-900">{formatCad(kpis.medSoldPrice)}</strong>) across{' '}
                <strong className="text-neutral-900">{kpis.closedSales.toLocaleString()}</strong> closed transactions
                totalling <strong className="text-neutral-900">{formatCompactCad(kpis.totalDollarVolume)}</strong> in sales volume.
                With <strong className="text-neutral-900">{kpis.newListings.toLocaleString()}</strong> new listings entering the market and{' '}
                <strong className="text-neutral-900">{kpis.activeListingsNow.toLocaleString()}</strong> active properties currently available, the market sits in{' '}
                <strong>{kpis.marketCondition.toLowerCase()}</strong> territory with homes selling in an average of{' '}
                <strong className="text-neutral-900">{kpis.avgDom} days</strong>.
              </p>
            </div>

            {/* Right Market Temperature Meter Card */}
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

              {/* Secondary Ratios Mini-Grid */}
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
                    Sales Volume
                  </span>
                  <span className="text-base font-extrabold text-neutral-900">
                    {formatCompactCad(kpis.totalDollarVolume)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 6 HEADLINE KPI CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {/* KPI 1: Average Sold Price */}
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
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <DeltaPill pct={kpis.avgSoldMomPct} suffix="MoM" />
                <DeltaPill pct={kpis.avgSoldYoyPct} suffix="YoY" />
              </div>
              <p className="text-[11px] text-neutral-300 border-t border-white/15 pt-3">
                Range: {formatCompactCad(kpis.minSoldPrice)} – {formatCompactCad(kpis.maxSoldPrice)} · Std Dev {formatCompactCad(kpis.stdDevSoldPrice)}
              </p>
            </div>

            {/* KPI 2: Median Sold Price */}
            <div className="rounded-3xl bg-[#F8F5EE] border border-neutral-200/80 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Median Sold Price
                </span>
                <span className="text-[11px] font-semibold text-neutral-400">50th Percentile</span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                {formatCad(kpis.medSoldPrice)}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <DeltaPill pct={kpis.medSoldMomPct} suffix="MoM" />
                <DeltaPill pct={kpis.medSoldYoyPct} suffix="YoY" />
              </div>
              <p className="text-[11px] text-neutral-500 border-t border-neutral-200/80 pt-3">
                Active Median List: <strong className="text-neutral-800">{formatCad(kpis.medListPrice)}</strong>
              </p>
            </div>

            {/* KPI 3: Active Inventory */}
            <div className="rounded-3xl bg-white border border-neutral-200 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Active Listings (Live)
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                {kpis.activeListingsNow.toLocaleString()}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <DeltaPill pct={kpis.activeYoyPct} suffix="YoY Supply" />
              </div>
              <p className="text-[11px] text-neutral-500 border-t border-neutral-100 pt-3">
                Avg Active Asking Price: <strong className="text-neutral-800">{formatCad(kpis.avgListPrice)}</strong>
              </p>
            </div>

            {/* KPI 4: Closed Sales */}
            <div className="rounded-3xl bg-white border border-neutral-200 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Closed Transactions
                </span>
                <span className="text-[11px] font-semibold text-neutral-400">
                  {data.latestMonthLabel}
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                {kpis.closedSales.toLocaleString()}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <DeltaPill pct={kpis.closedMomPct} suffix="MoM" />
                <DeltaPill pct={kpis.closedYoyPct} suffix="YoY" />
              </div>
              <p className="text-[11px] text-neutral-500 border-t border-neutral-100 pt-3">
                Total Dollar Volume: <strong className="text-neutral-800">{formatCompactCad(kpis.totalDollarVolume)}</strong>
              </p>
            </div>

            {/* KPI 5: New Listings */}
            <div className="rounded-3xl bg-[#F8F5EE] border border-neutral-200/80 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  New Listings
                </span>
                <span className="text-[11px] font-semibold text-neutral-400">
                  {data.latestMonthLabel}
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                {kpis.newListings.toLocaleString()}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <DeltaPill pct={kpis.newMomPct} suffix="MoM" />
                <DeltaPill pct={kpis.newYoyPct} suffix="YoY" />
              </div>
              <p className="text-[11px] text-neutral-500 border-t border-neutral-200/80 pt-3">
                Absorption (SNLR): <strong className="text-neutral-800">{kpis.snlr}% of new supply sold</strong>
              </p>
            </div>

            {/* KPI 6: Days on Market */}
            <div className="rounded-3xl bg-primary/10 border border-primary/20 p-6 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Days on Market (DOM)
                </span>
                <span className="text-[11px] font-semibold text-neutral-600">Market Speed</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                  {kpis.avgDom} Days
                </span>
                <span className="text-xs font-bold text-neutral-600">
                  (Median: {kpis.medDom}d)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {kpis.domDiffYoy !== null ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white text-neutral-800 border border-neutral-200">
                    {kpis.domDiffYoy > 0
                      ? `+${kpis.domDiffYoy} days vs last year`
                      : kpis.domDiffYoy < 0
                      ? `${kpis.domDiffYoy} days faster YoY`
                      : 'Unchanged YoY'}
                  </span>
                ) : (
                  <span className="text-xs text-neutral-500">—</span>
                )}
              </div>
              <p className="text-[11px] text-neutral-600 border-t border-primary/20 pt-3">
                Average time to firm / close residential listings
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HISTORICAL PRICE TRENDS CHART & HORIZON PERFORMANCE TABLE */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2">
              <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                Price Trajectory
              </span>
              <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-neutral-900 tracking-tight">
              {data.scopeLabel} Sold &amp; List Price History
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl">
              Hover over any month to compare average sold prices, median sold benchmarks, and average asking prices side-by-side.
            </p>
          </div>

          <PriceTrendChart series={data.monthlySeries} scopeLabel={data.scopeLabel} />

          {/* Horizon Price Change Table (1M, 3M, 6M, 1Y) */}
          {data.horizons.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-base sm:text-lg font-bold text-neutral-900">
                Historical Price Change Benchmarks
              </h3>
              <div className="overflow-x-auto rounded-3xl border border-neutral-200/80">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <caption className="sr-only">
                    Historical Price Change Benchmarks for {data.scopeLabel}
                  </caption>
                  <thead>
                    <tr className="bg-[#F8F5EE] text-neutral-600 text-[11px] uppercase tracking-wider border-b border-neutral-200/80">
                      <th scope="col" className="py-3.5 px-4 font-bold">Timeframe</th>
                      <th scope="col" className="py-3.5 px-4 font-bold">Comparison Month</th>
                      <th scope="col" className="py-3.5 px-4 font-bold text-right">Prior Avg Sold</th>
                      <th scope="col" className="py-3.5 px-4 font-bold text-right">Current Avg Sold</th>
                      <th scope="col" className="py-3.5 px-4 font-bold text-right">Net Change ($)</th>
                      <th scope="col" className="py-3.5 px-4 font-bold text-right">Avg Change (%)</th>
                      <th scope="col" className="py-3.5 px-4 font-bold text-right">Median Change (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 bg-white">
                    {data.horizons.map((h) => (
                      <tr key={h.period} className="hover:bg-[#F8F5EE]/40 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-neutral-900">{h.period}</td>
                        <td className="py-3.5 px-4 text-neutral-600">{h.compareMonth}</td>
                        <td className="py-3.5 px-4 text-right text-neutral-600 font-medium">
                          {formatCad(h.pastAvgPrice)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-neutral-900">
                          {formatCad(h.currentAvgPrice)}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-bold ${
                            h.changeDollar >= 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {h.changeDollar >= 0 ? '+' : '-'}
                          {formatCad(Math.abs(h.changeDollar))}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <DeltaPill pct={h.changePct} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <DeltaPill pct={h.medChangePct} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. INVENTORY MOMENTUM & MARKET ABSORPTION CHARTS */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Supply vs Demand */}
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 md:p-10 shadow-sm border border-neutral-200/60 space-y-5">
            <div className="space-y-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                Inventory &amp; Sales Volume
              </span>
              <h2 className="text-2xl font-bold text-neutral-900 tracking-tight">
                New Listings vs. Closed Sales
              </h2>
              <p className="text-xs text-neutral-500">
                12-month comparison of monthly new supply, closed buyer demand, and total active inventory.
              </p>
            </div>
            <SupplyDemandChart series={data.monthlySeries} />
          </div>

          {/* Days on Market Velocity */}
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 md:p-10 shadow-sm border border-neutral-200/60 space-y-5">
            <div className="space-y-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                Market Velocity
              </span>
              <h2 className="text-2xl font-bold text-neutral-900 tracking-tight">
                Days on Market (Avg vs. Median)
              </h2>
              <p className="text-xs text-neutral-500">
                Tracks how quickly homes are selling across {data.scopeLabel} month-over-month.
              </p>
            </div>
            <DomVelocityChart series={data.monthlySeries} />
          </div>
        </div>
      </section>

      {/* 6. PROPERTY TYPE BREAKDOWN & BEDROOM BREAKDOWN */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto space-y-8">
        {/* Property Type Breakdown */}
        {data.propertyTypes.length > 0 && (
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
                <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                  Asset Class Performance
                </span>
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                Statistics by Property Type ({data.scopeLabel})
              </h2>
              <p className="text-xs sm:text-sm text-neutral-500">
                Trailing 12-month sold prices, active asking prices, and market share by housing structure.
              </p>
            </div>

            {/* Top 4 Property Type Highlight Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {data.propertyTypes.slice(0, 4).map((pt) => (
                <div
                  key={pt.type}
                  className="rounded-3xl bg-[#F8F5EE] border border-neutral-200/70 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-800">
                      {pt.label}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-primary border border-neutral-200">
                      {pt.sharePct}% Share
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase text-neutral-400">
                      Avg Sold Price
                    </span>
                    <span className="text-2xl font-extrabold text-neutral-900">
                      {formatCad(pt.avgSoldPrice)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-neutral-200/80 flex items-center justify-between text-xs text-neutral-600 font-semibold">
                    <span>{pt.soldCount.toLocaleString()} Sold</span>
                    <span>{pt.activeCount.toLocaleString()} Active</span>
                    <span>{pt.avgDom}d DOM</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Full Property Type Table */}
            <div className="overflow-x-auto rounded-3xl border border-neutral-200/80">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#F8F5EE] text-neutral-600 text-[11px] uppercase tracking-wider border-b border-neutral-200/80">
                    <th className="py-3.5 px-4 font-bold">Property Type</th>
                    <th className="py-3.5 px-4 font-bold text-right">Avg Sold Price</th>
                    <th className="py-3.5 px-4 font-bold text-right">Median Sold</th>
                    <th className="py-3.5 px-4 font-bold text-right">Avg Active List</th>
                    <th className="py-3.5 px-4 font-bold text-right">Sold (12M)</th>
                    <th className="py-3.5 px-4 font-bold text-right">Active Now</th>
                    <th className="py-3.5 px-4 font-bold text-right">Avg DOM</th>
                    <th className="py-3.5 px-4 font-bold w-36">Market Share</th>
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
        )}

        {/* Bedroom Breakdown */}
        {data.bedrooms.length > 0 && (
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
                <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                  Unit Size Analytics
                </span>
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                Pricing &amp; Demand by Bedroom Count
              </h2>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-neutral-200/80">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <caption className="sr-only">
                  Pricing and Demand by Bedroom Count in {data.scopeLabel}
                </caption>
                <thead>
                  <tr className="bg-[#F8F5EE] text-neutral-600 text-[11px] uppercase tracking-wider border-b border-neutral-200/80">
                    <th scope="col" className="py-3.5 px-4 font-bold">Configuration</th>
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
                  {data.bedrooms.map((b) => (
                    <tr key={b.beds} className="hover:bg-[#F8F5EE]/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-neutral-900">{b.label}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-neutral-900">
                        {formatCad(b.avgSoldPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-700 font-medium">
                        {formatCad(b.medSoldPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-600">
                        {formatCad(b.avgListPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-neutral-800">
                        {b.soldCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-emerald-700">
                        {b.activeCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-600">
                        {b.avgDom > 0 ? `${b.avgDom}d` : '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-secondary rounded-full"
                              style={{ width: `${Math.min(100, b.sharePct)}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold text-neutral-600 w-10 text-right">
                            {b.sharePct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* 7. ALL 9 GTA CITIES REGIONAL COMPARISON LEADERBOARD */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2">
              <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                Regional Comparison
              </span>
              <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              9-City GTA Real Estate Leaderboard
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500">
              Side-by-side trailing 12-month sold performance and live active supply across all 9 target GTA municipalities. Click any city to drill into its local report.
            </p>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-neutral-200/80">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <caption className="sr-only">
                9-City Greater Toronto Area Real Estate Leaderboard
              </caption>
              <thead>
                <tr className="bg-secondary text-white text-[11px] uppercase tracking-wider">
                  <th scope="col" className="py-4 px-4 font-bold">City / Municipality</th>
                  <th scope="col" className="py-4 px-4 font-bold">Region</th>
                  <th scope="col" className="py-4 px-4 font-bold text-right">Avg Sold (12M)</th>
                  <th scope="col" className="py-4 px-4 font-bold text-right">Median Sold</th>
                  <th scope="col" className="py-4 px-4 font-bold text-right">Avg Active List</th>
                  <th scope="col" className="py-4 px-4 font-bold text-right">Sold (12M)</th>
                  <th scope="col" className="py-4 px-4 font-bold text-right">Active Now</th>
                  <th scope="col" className="py-4 px-4 font-bold text-right">Avg DOM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 bg-white">
                {data.cityComparison.map((city) => {
                  const isCurrent = data.selectedSlug === city.slug;
                  return (
                    <tr
                      key={city.slug}
                      className={`transition-colors ${
                        isCurrent ? 'bg-primary/5' : 'hover:bg-[#F8F5EE]/60'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-bold">
                        <Link
                          href={`/market-stats/${city.slug}`}
                          className="text-neutral-900 hover:text-primary flex items-center gap-2"
                        >
                          <span>{city.label}</span>
                          {isCurrent && (
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-primary text-white">
                              Viewing
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-neutral-500 font-medium">{city.region}</td>
                      <td className="py-3.5 px-4 text-right font-extrabold text-neutral-900">
                        {formatCad(city.avgSoldPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-700 font-semibold">
                        {formatCad(city.medSoldPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-600">
                        {formatCad(city.avgListPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-neutral-800">
                        {city.soldCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-700">
                        {city.activeCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-600 font-medium">
                        {city.avgDom > 0 ? `${city.avgDom}d` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 8. NEIGHBOURHOOD EXPLORER TABLE */}
      {data.neighborhoods.length > 0 && (
        <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60">
            <NeighborhoodExplorerTable
              neighborhoods={data.neighborhoods}
              scopeLabel={data.scopeLabel}
              citySlug={data.selectedSlug !== 'all' ? data.selectedSlug : undefined}
            />
          </div>
        </section>
      )}

      {/* 9. MONTHLY HISTORICAL LEDGER (LAST 12 COMPLETE MONTHS) */}
      {recent12Reversed.length > 0 && (
        <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
                <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                  Monthly Ledger
                </span>
                <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
                Month-by-Month Market History ({data.scopeLabel})
              </h2>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-neutral-200/80">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <caption className="sr-only">
                  Month-by-Month Market History for {data.scopeLabel}
                </caption>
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
                    <th scope="col" className="py-3.5 px-4 font-bold text-right">Total Volume</th>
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
                      <td className="py-3.5 px-4 text-right font-semibold text-neutral-700">
                        {m.snlr}%
                      </td>
                      <td className="py-3.5 px-4 text-right text-neutral-600">
                        {m.avgDom > 0 ? `${m.avgDom}d` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-neutral-800">
                        {formatCompactCad(m.totalSoldVolume)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 10. SELLER / INVESTOR CTA CALLOUT */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
        <div className="bg-secondary rounded-[2.5rem] p-8 sm:p-10 md:p-12 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center lg:text-left max-w-2xl">
            <span className="text-primary font-extrabold text-xl select-none block" aria-hidden="true">
              \\\
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight uppercase">
              Curious What Your {data.selectedSlug === 'all' ? 'GTA' : data.scopeLabel} Property Is Worth Today?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              City-wide averages only tell half the story. Get a street-specific Comparative Market Analysis (CMA) factoring in your lot dimensions, zoning potential, and interior upgrades.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <AnimatedButton href="/sell" variant="primary">
              Get Free Home Valuation
            </AnimatedButton>
            <AnimatedButton
              href={
                data.selectedSlug === 'all'
                  ? '/sold-homes'
                  : `/sold-homes?city=${encodeURIComponent(
                      MARKET_CITIES.find((c) => c.slug === data.selectedSlug)?.apiCity ||
                        data.scopeLabel
                    )}`
              }
              variant="secondary"
            >
              Browse Sold Listings
            </AnimatedButton>
          </div>
        </div>
      </section>

      {/* 11. SEARCH ENGINE & BUYER/SELLER FAQ SECTION */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2">
              <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                Frequently Asked Questions
              </span>
              <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-neutral-900 tracking-tight">
              {data.scopeLabel} Real Estate Market FAQs
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl">
              Common questions answered using verified live MLS® data and market insights from RealtHer Group.
            </p>
          </div>

          <div className="space-y-4">
            {faqItems.map((item, idx) => (
              <details
                key={idx}
                className="group border border-neutral-200 rounded-2xl bg-[#F8F5EE]/40 p-5 sm:p-6 transition-all open:bg-white open:shadow-sm"
              >
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-bold text-base sm:text-lg text-neutral-900 select-none">
                  <span>{item.q}</span>
                  <span className="shrink-0 w-8 h-8 rounded-full bg-neutral-200/70 group-open:bg-primary group-open:text-white flex items-center justify-center text-sm font-bold transition-all text-neutral-700">
                    <span className="group-open:hidden">+</span>
                    <span className="hidden group-open:inline">−</span>
                  </span>
                </summary>
                <p className="mt-4 text-xs sm:text-sm text-neutral-600 leading-relaxed pt-2 border-t border-neutral-200/60">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 12. GREATER TORONTO AREA REGIONAL INTERLINK DIRECTORY (SEO MESH) */}
      <section className="w-full px-4 md:px-8 max-w-7xl mx-auto">
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 md:p-12 shadow-sm border border-neutral-200/60 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2">
              <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
              <span className="text-xs font-semibold tracking-wide text-secondary uppercase">
                GTA Municipal Network
              </span>
              <span className="text-primary font-bold text-lg select-none" aria-hidden="true">\\\</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              Explore Real Estate Across 9 GTA Municipalities
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl">
              Access hyper-local market intelligence, active homes for sale, and recent MLS® sold records across all major Greater Toronto Area communities.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {MARKET_CITIES.map((c) => {
              const isSelected = data.selectedSlug === c.slug;
              return (
                <div
                  key={c.slug}
                  className={`rounded-2xl p-5 border transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-neutral-200/80 bg-[#F8F5EE]/40 hover:bg-[#F8F5EE]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-extrabold text-base text-neutral-900">
                      {c.label}
                    </h3>
                    <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wide">
                      {c.region}
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-2 text-xs">
                    <div>
                      <Link
                        href={`/market-stats/${c.slug}`}
                        className="text-primary hover:underline font-bold inline-flex items-center gap-1.5"
                      >
                        <span>📊</span>
                        <span>{c.label} Market Stats &amp; Trends</span>
                      </Link>
                    </div>
                    <div>
                      <Link
                        href={`/buy?city=${encodeURIComponent(c.apiCity)}`}
                        className="text-neutral-700 hover:text-primary transition-colors font-medium inline-flex items-center gap-1.5"
                      >
                        <span>🏠</span>
                        <span>Homes for Sale in {c.label}</span>
                      </Link>
                    </div>
                    <div>
                      <Link
                        href={`/sold-homes?city=${encodeURIComponent(c.apiCity)}`}
                        className="text-neutral-700 hover:text-primary transition-colors font-medium inline-flex items-center gap-1.5"
                      >
                        <span>🏷️</span>
                        <span>Recent Sold Listings in {c.label}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. CONTACT SECTION */}
      <GetInTouch />
    </main>
  );
}

