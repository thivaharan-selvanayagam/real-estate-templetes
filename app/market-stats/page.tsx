// src/app/market-stats/page.tsx
import { redirect } from 'next/navigation';

export const revalidate = 1800;

interface PageProps {
  searchParams?: Promise<{ city?: string }> | { city?: string };
}

export default async function MarketStatsRootPage({ searchParams }: PageProps) {
  const params = await Promise.resolve(searchParams);
  const city = params?.city?.toLowerCase();

  if (city) {
    redirect(`/market-stats/${city}`);
  }

  redirect('/market-stats/toronto');
}
