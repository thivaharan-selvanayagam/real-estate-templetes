// src/app/market-stats/[city]/[neighborhood]/page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import { brand } from '@/config/brand';
import { getNeighborhoodStatsDashboard, MARKET_CITIES } from '@/lib/marketStats';
import NeighborhoodStatsView from '@/components/market/NeighborhoodStatsView';

export const revalidate = 1800;

interface PageProps {
  params: Promise<{ city: string; neighborhood: string }> | { city: string; neighborhood: string };
}

export async function generateMetadata({ params }: PageProps) {
  const { city, neighborhood } = await Promise.resolve(params);
  const data = await getNeighborhoodStatsDashboard(city, neighborhood);

  if (!data) {
    return {
      title: `Neighbourhood Market Stats | ${brand.siteName}`,
    };
  }

  const { neighborhoodName, city: cityObj, kpis, neighborhoodSlug } = data;
  const canonicalUrl = `https://realthergroup.com/market-stats/${cityObj.slug}/${neighborhoodSlug}`;
  const title = `${neighborhoodName}, ${cityObj.label} Real Estate Market Stats & House Prices (2026) | ${brand.siteName}`;
  const description = `Live MLS® real estate stats for ${neighborhoodName}, ${cityObj.label}. Current average sold price is $${kpis.avgSoldPrice.toLocaleString('en-CA')} (median $${kpis.medSoldPrice.toLocaleString('en-CA')}), ${kpis.activeListingsNow} active homes for sale, days on market, and monthly price trends.`;

  const keywords = [
    `${neighborhoodName} real estate market stats`,
    `${neighborhoodName} ${cityObj.label} house prices`,
    `average home price in ${neighborhoodName}`,
    `${neighborhoodName} MLS sold prices`,
    `homes for sale in ${neighborhoodName} ${cityObj.label}`,
    `${neighborhoodName} property trends 2026`,
    `${neighborhoodName} days on market`,
    `${cityObj.label} neighbourhood real estate`,
    'RealtHer Group real estate',
  ];

  return {
    metadataBase: new URL('https://realthergroup.com'),
    title,
    description,
    keywords,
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
          alt: `${neighborhoodName}, ${cityObj.label} Real Estate Market Statistics and Trends`,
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

export default async function NeighborhoodMarketStatsPage({ params }: PageProps) {
  const { city, neighborhood } = await Promise.resolve(params);
  const data = await getNeighborhoodStatsDashboard(city, neighborhood);

  if (!data) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://realthergroup.com' },
          { '@type': 'ListItem', position: 2, name: 'Market Stats', item: 'https://realthergroup.com/market-stats' },
          {
            '@type': 'ListItem',
            position: 3,
            name: data.city.label,
            item: `https://realthergroup.com/market-stats/${data.city.slug}`,
          },
          {
            '@type': 'ListItem',
            position: 4,
            name: data.neighborhoodName,
            item: `https://realthergroup.com/market-stats/${data.city.slug}/${data.neighborhoodSlug}`,
          },
        ],
      },
      {
        '@type': 'Dataset',
        name: `${data.neighborhoodName}, ${data.city.label} Real Estate Market Statistics`,
        description: `Monthly real estate metrics including average sold price, median sold price, inventory, and days on market for ${data.neighborhoodName}, ${data.city.label}.`,
        spatialCoverage: `${data.neighborhoodName}, ${data.city.label}, Ontario, Canada`,
        variableMeasured: [
          'Average Sold Price',
          'Median Sold Price',
          'Active Inventory',
          'Days on Market',
          'SNLR',
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NeighborhoodStatsView data={data} />
    </>
  );
}
