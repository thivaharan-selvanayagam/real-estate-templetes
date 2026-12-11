// src/app/market-stats/[city]/page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import { brand } from '@/config/brand';
import { getMarketStatsDashboard, MARKET_CITIES } from '@/lib/marketStats';
import MarketStatsView from '@/components/market/MarketStatsView';

export const revalidate = 1800;

export function generateStaticParams() {
  return [
    { city: 'all' },
    ...MARKET_CITIES.map((c) => ({ city: c.slug })),
  ];
}

interface PageProps {
  params: Promise<{ city: string }> | { city: string };
}

export async function generateMetadata({ params }: PageProps) {
  const { city } = await Promise.resolve(params);
  const slug = (city || 'toronto').toLowerCase();
  const isAll = slug === 'all';
  const cityObj = MARKET_CITIES.find((c) => c.slug === slug);

  if (!isAll && !cityObj) {
    return {
      title: `Market Stats | ${brand.siteName}`,
    };
  }

  const name = isAll ? 'Greater Toronto Area (GTA)' : cityObj?.label || 'Toronto';
  const canonicalUrl = `https://realthergroup.com/market-stats/${slug}`;
  const title = `${name} Real Estate Market Stats & Housing Trends (2026) | ${brand.siteName}`;
  const description = `Live MLS® real estate market statistics for ${name}: average sold prices, median benchmarks, active inventory, sales-to-new-listings ratio (SNLR), days on market, property type breakdowns, and neighbourhood trends. Updated monthly.`;

  const cityKeywords = isAll
    ? [
        'GTA real estate market stats',
        'Greater Toronto Area housing market trends 2026',
        'GTA average home price',
        'Toronto region real estate statistics',
        'MLS sold prices GTA',
        'GTA months of inventory',
        'Toronto real estate board market report',
        'GTA housing supply and demand',
        'RealtHer Group real estate',
        'RE/MAX Metropolis Realty market report',
      ]
    : [
        `${name} real estate market stats`,
        `${name} housing market trends 2026`,
        `average house price in ${name}`,
        `median home price ${name}`,
        `${name} MLS sold prices`,
        `${name} days on market`,
        `${name} real estate inventory`,
        `is ${name} a buyers or sellers market`,
        `${name} detached vs condo prices`,
        `${name} neighbourhood real estate stats`,
        `${name} property investment trends`,
        `${name} Ontario real estate advisor`,
        'RealtHer Group RE/MAX Metropolis',
      ];

  return {
    metadataBase: new URL('https://realthergroup.com'),
    title,
    description,
    keywords: cityKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: brand.siteName,
      locale: 'en_CA',
      type: 'article',
      images: [
        {
          url: brand.images.hero,
          width: 1200,
          height: 630,
          alt: `${name} Real Estate Market Statistics and Trends`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [brand.images.hero],
      creator: '@realthergroup',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function CityMarketStatsPage({ params }: PageProps) {
  const { city } = await Promise.resolve(params);
  const slug = (city || 'toronto').toLowerCase();
  const isAll = slug === 'all';
  const isValid = isAll || MARKET_CITIES.some((c) => c.slug === slug);

  if (!isValid) {
    notFound();
  }

  const data = await getMarketStatsDashboard(slug);
  return <MarketStatsView data={data} />;
}
