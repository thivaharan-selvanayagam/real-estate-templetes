// src/lib/marketStats.ts
// server-only omitted for broader compatibility
import { slugifyNeighborhood } from '@/lib/slugUtils';

export interface MarketCityConfig {
  slug: string;
  label: string;
  apiCity: string;
  region: string;
}

export const MARKET_CITIES: MarketCityConfig[] = [
  { slug: 'toronto', label: 'Toronto', apiCity: 'Toronto', region: 'Toronto' },
  { slug: 'mississauga', label: 'Mississauga', apiCity: 'Mississauga', region: 'Peel Region' },
  { slug: 'brampton', label: 'Brampton', apiCity: 'Brampton', region: 'Peel Region' },
  { slug: 'vaughan', label: 'Vaughan', apiCity: 'Vaughan', region: 'York Region' },
  { slug: 'markham', label: 'Markham', apiCity: 'Markham', region: 'York Region' },
  { slug: 'stouffville', label: 'Stouffville', apiCity: 'Whitchurch-Stouffville', region: 'York Region' },
  { slug: 'pickering', label: 'Pickering', apiCity: 'Pickering', region: 'Durham Region' },
  { slug: 'ajax', label: 'Ajax', apiCity: 'Ajax', region: 'Durham Region' },
  { slug: 'oshawa', label: 'Oshawa', apiCity: 'Oshawa', region: 'Durham Region' },
];

export interface MonthlyStatPoint {
  month: string; // YYYY-MM
  label: string; // e.g. "Nov 2026"
  shortLabel: string; // e.g. "Nov '26"
  avgSoldPrice: number;
  medSoldPrice: number;
  minSoldPrice: number;
  maxSoldPrice: number;
  totalSoldVolume: number;
  stdDevSoldPrice: number;
  avgListPrice: number;
  medListPrice: number;
  closedCount: number;
  newCount: number;
  availableCount: number;
  avgDom: number;
  medDom: number;
  snlr: number; // Sales-to-New-Listings Ratio (0-100+)
  moi: number; // Months of Inventory
  momPriceChangePct: number | null;
}

export interface HorizonComparison {
  period: string;
  compareMonth: string;
  pastAvgPrice: number;
  currentAvgPrice: number;
  changeDollar: number;
  changePct: number | null;
  pastMedPrice: number;
  medChangePct: number | null;
}

export interface PropertyTypeBreakdown {
  type: string;
  label: string;
  soldCount: number;
  activeCount: number;
  avgSoldPrice: number;
  medSoldPrice: number;
  avgListPrice: number;
  avgDom: number;
  sharePct: number;
}

export interface BedroomBreakdown {
  beds: string;
  label: string;
  soldCount: number;
  activeCount: number;
  avgSoldPrice: number;
  medSoldPrice: number;
  avgListPrice: number;
  avgDom: number;
  sharePct: number;
}

export interface CityComparisonRow {
  slug: string;
  label: string;
  region: string;
  activeCount: number;
  avgListPrice: number;
  medListPrice: number;
  soldCount: number;
  avgSoldPrice: number;
  medSoldPrice: number;
  avgDom: number;
  soldToListPct: number | null;
}

export interface NeighborhoodStatRow {
  neighborhood: string;
  soldCount: number;
  activeCount: number;
  avgSoldPrice: number;
  medSoldPrice: number;
  avgListPrice: number;
  avgDom: number;
}

export interface MarketDashboardData {
  hasLiveKey: boolean;
  selectedSlug: string; // 'all' or city slug
  scopeLabel: string; // e.g. "Toronto" or "Greater Toronto Area (9 Cities)"
  regionLabel: string;
  latestMonthLabel: string;
  latestMonthKey: string;
  kpis: {
    avgSoldPrice: number;
    avgSoldMomPct: number | null;
    avgSoldYoyPct: number | null;
    medSoldPrice: number;
    medSoldMomPct: number | null;
    medSoldYoyPct: number | null;
    minSoldPrice: number;
    maxSoldPrice: number;
    stdDevSoldPrice: number;
    totalDollarVolume: number;
    activeListingsNow: number;
    activeAvailableLatestMonth: number;
    activeYoyPct: number | null;
    newListings: number;
    newMomPct: number | null;
    newYoyPct: number | null;
    closedSales: number;
    closedMomPct: number | null;
    closedYoyPct: number | null;
    avgDom: number;
    medDom: number;
    domDiffYoy: number | null;
    avgListPrice: number;
    medListPrice: number;
    soldToListRatioPct: number | null;
    snlr: number;
    moi: number;
    marketCondition: "Seller's Market" | 'Balanced Market' | "Buyer's Market";
  };
  monthlySeries: MonthlyStatPoint[];
  horizons: HorizonComparison[];
  propertyTypes: PropertyTypeBreakdown[];
  bedrooms: BedroomBreakdown[];
  cityComparison: CityComparisonRow[];
  neighborhoods: NeighborhoodStatRow[];
}

export interface NeighborhoodDashboardData {
  hasLiveKey: boolean;
  city: MarketCityConfig;
  neighborhoodName: string;
  neighborhoodSlug: string;
  scopeLabel: string;
  regionLabel: string;
  latestMonthLabel: string;
  latestMonthKey: string;
  kpis: {
    avgSoldPrice: number;
    avgSoldMomPct: number | null;
    avgSoldYoyPct: number | null;
    medSoldPrice: number;
    medSoldMomPct: number | null;
    medSoldYoyPct: number | null;
    minSoldPrice: number;
    maxSoldPrice: number;
    totalDollarVolume: number;
    activeListingsNow: number;
    newListings: number;
    closedSales: number;
    avgDom: number;
    medDom: number;
    avgListPrice: number;
    medListPrice: number;
    soldToListRatioPct: number | null;
    snlr: number;
    moi: number;
    marketCondition: "Seller's Market" | 'Balanced Market' | "Buyer's Market";
  };
  monthlySeries: MonthlyStatPoint[];
  propertyTypes: PropertyTypeBreakdown[];
  sisterNeighborhoods: NeighborhoodStatRow[];
}

const PROPERTY_TYPE_LABELS: Record<string, string> = {
  Detached: 'Detached Homes',
  'Semi-Detached': 'Semi-Detached',
  'Att/Row/Twnhouse': 'Freehold Townhouse',
  'Condo Townhouse': 'Condo Townhouse',
  'Condo Apt': 'Condo Apartment',
  Link: 'Link Homes',
  Duplex: 'Duplex',
  Triplex: 'Triplex',
  Multiplex: 'Multiplex',
  'Comm Element Condo': 'Common Element Condo',
};

function formatMonthLabel(ym: string, short = false): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  const date = new Date(Date.UTC(y, m - 1, 15));
  if (short) {
    const mon = date.toLocaleString('en-CA', { month: 'short', timeZone: 'UTC' });
    return `${mon} '${String(y).slice(-2)}`;
  }
  return date.toLocaleString('en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function pctChange(current: number, previous: number | undefined): number | null {
  if (!previous || previous <= 0 || !current || current <= 0) return null;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function shiftYearMonth(ym: string, deltaMonths: number): string {
  const [y, m] = ym.split('-').map(Number);
  const total = y * 12 + (m - 1) + deltaMonths;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${ny}-${String(nm).padStart(2, '0')}`;
}

async function fetchRepliersJson(queryString: string): Promise<any | null> {
  const base = (process.env.REPLIERS_BASE_URL || 'https://api.repliers.io').replace(/\/$/, '');
  const apiKey = process.env.REPLIERS_API_KEY?.trim().replace(/^["']|["']$/g, '');

  if (!apiKey || apiKey === 'undefined' || apiKey.startsWith('your_')) {
    return null;
  }

  try {
    const res = await fetch(`${base}/listings?${queryString}`, {
      headers: {
        'REPLIERS-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
      next: { revalidate: 1800 }, // Cache 30 minutes for fast interactive navigation
    });
    if (!res.ok) {
      console.warn(`Repliers market stats HTTP ${res.status} for query: ${queryString.slice(0, 120)}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    console.error('Repliers market stats fetch error:', err);
    return null;
  }
}

export async function getMarketStatsDashboard(
  rawCitySlug?: string
): Promise<MarketDashboardData> {
  const normalizedSlug = (rawCitySlug || 'toronto').toLowerCase().trim();
  const matchedCity = MARKET_CITIES.find((c) => c.slug === normalizedSlug);
  const isAllGta = normalizedSlug === 'all' || normalizedSlug === 'gta';
  const selectedCity = isAllGta ? null : matchedCity || MARKET_CITIES[0];

  const selectedSlug = isAllGta ? 'all' : selectedCity!.slug;
  const scopeLabel = isAllGta ? 'Greater Toronto Area (All 9 Cities)' : selectedCity!.label;
  const regionLabel = isAllGta ? '9 Major GTA Municipalities' : selectedCity!.region;

  const allCitiesParams = MARKET_CITIES.map((c) => `city=${encodeURIComponent(c.apiCity)}`).join('&');
  const targetCityParams = isAllGta
    ? allCitiesParams
    : `city=${encodeURIComponent(selectedCity!.apiCity)}`;

  //Trailing 12 months cutoff for crisp current-market aggregate comparisons (Property Type, Bedrooms, Cities, Neighbourhoods)
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const minSoldDate = oneYearAgo.toISOString().split('T')[0];

  const baseClassFilter = 'type=Sale&class=residential&class=condo&listings=false';

  // Execute all 5 analytical queries in parallel!
  const [
    monthlyRaw,
    soldBreakdownsRaw,
    activeBreakdownsRaw,
    multiCitySoldRaw,
    multiCityActiveRaw,
  ] = await Promise.all([
    // 1. Multi-year monthly time-series (Active + Sold + New + Price + DOM)
    fetchRepliersJson(
      `${targetCityParams}&${baseClassFilter}&status=A&status=U&statistics=avg-soldPrice,med-soldPrice,min-soldPrice,max-soldPrice,sum-soldPrice,sd-soldPrice,avg-listPrice,med-listPrice,avg-daysOnMarket,med-daysOnMarket,cnt-available,cnt-closed,cnt-new,grp-mth`
    ),
    // 2. Trailing 12M Sold breakdowns by Property Type, Bedrooms, and Neighbourhood
    fetchRepliersJson(
      `${targetCityParams}&${baseClassFilter}&status=U&lastStatus=Sld&minSoldDate=${minSoldDate}&aggregates=details.propertyType,details.numBedrooms,address.neighborhood&aggregateStatistics=true&statistics=avg-soldPrice,med-soldPrice,avg-daysOnMarket,cnt-closed`
    ),
    // 3. Current Active inventory breakdowns by Property Type, Bedrooms, and Neighbourhood
    fetchRepliersJson(
      `${targetCityParams}&${baseClassFilter}&status=A&aggregates=details.propertyType,details.numBedrooms,address.neighborhood&aggregateStatistics=true&statistics=avg-listPrice,med-listPrice,avg-daysOnMarket`
    ),
    // 4. All 9 GTA Cities Sold Comparison (Trailing 12M)
    fetchRepliersJson(
      `${allCitiesParams}&${baseClassFilter}&status=U&lastStatus=Sld&minSoldDate=${minSoldDate}&aggregates=address.city&aggregateStatistics=true&statistics=avg-soldPrice,med-soldPrice,avg-daysOnMarket,cnt-closed`
    ),
    // 5. All 9 GTA Cities Active Inventory Comparison
    fetchRepliersJson(
      `${allCitiesParams}&${baseClassFilter}&status=A&aggregates=address.city&aggregateStatistics=true&statistics=avg-listPrice,med-listPrice,avg-daysOnMarket`
    ),
  ]);

  const hasLiveKey = Boolean(monthlyRaw);

  // --- 1. PARSE MONTHLY TIME-SERIES ---
  const stats = monthlyRaw?.statistics || {};
  const soldMthMap: Record<string, any> = stats.soldPrice?.mth || {};
  const listMthMap: Record<string, any> = stats.listPrice?.mth || {};
  const domMthMap: Record<string, any> = stats.daysOnMarket?.mth || {};
  const availMthMap: Record<string, any> = stats.available?.mth || {};
  const closedMthMap: Record<string, any> = stats.closed?.mth || {};
  const newMthMap: Record<string, any> = stats.new?.mth || {};

  const allMonthKeys = Array.from(
    new Set([
      ...Object.keys(soldMthMap),
      ...Object.keys(closedMthMap),
      ...Object.keys(newMthMap),
      ...Object.keys(availMthMap),
    ])
  ).sort();

  // Exclude an incomplete current calendar month if we are earlier than day 27 (e.g., Dec 1 has only 1 day of sales)
  const now = new Date();
  const currentYm = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const isEarlyInMonth = now.getUTCDate() < 27;

  const usableMonths = allMonthKeys.filter((ym) => {
    if (isEarlyInMonth && ym >= currentYm) return false;
    const sc = Number(closedMthMap[ym]?.count ?? soldMthMap[ym]?.count ?? 0);
    const nc = Number(newMthMap[ym]?.count ?? 0);
    return sc > 0 || nc > 0;
  });

  // Keep last 24 complete months for rich historical reporting
  const recent24Keys = usableMonths.slice(-24);

  const monthlySeries: MonthlyStatPoint[] = recent24Keys.map((ym, idx) => {
    const sp = soldMthMap[ym] || {};
    const lp = listMthMap[ym] || {};
    const dm = domMthMap[ym] || {};
    const closedCount = Number(closedMthMap[ym]?.count ?? sp.count ?? 0);
    const newCount = Number(newMthMap[ym]?.count ?? 0);
    const rawAvail = availMthMap[ym];
    const availableCount = Number(typeof rawAvail === 'object' ? rawAvail?.count ?? 0 : rawAvail ?? 0);

    const avgSoldPrice = Math.round(Number(sp.avg || 0));
    const prevKey = idx > 0 ? recent24Keys[idx - 1] : shiftYearMonth(ym, -1);
    const prevAvg = Math.round(Number(soldMthMap[prevKey]?.avg || 0));

    const snlr = newCount > 0 ? Number(((closedCount / newCount) * 100).toFixed(1)) : 0;
    const moi = closedCount > 0 ? Number((availableCount / closedCount).toFixed(1)) : 0;

    return {
      month: ym,
      label: formatMonthLabel(ym, false),
      shortLabel: formatMonthLabel(ym, true),
      avgSoldPrice,
      medSoldPrice: Math.round(Number(sp.med || 0)),
      minSoldPrice: Math.round(Number(sp.min || 0)),
      maxSoldPrice: Math.round(Number(sp.max || 0)),
      totalSoldVolume: Math.round(Number(sp.sum || 0)),
      stdDevSoldPrice: Math.round(Number(sp.sd || 0)),
      avgListPrice: Math.round(Number(lp.avg || 0)),
      medListPrice: Math.round(Number(lp.med || 0)),
      closedCount,
      newCount,
      availableCount,
      avgDom: Math.round(Number(dm.avg || 0)),
      medDom: Math.round(Number(dm.med || 0)),
      snlr,
      moi,
      momPriceChangePct: pctChange(avgSoldPrice, prevAvg),
    };
  });

  const latestPoint: MonthlyStatPoint | undefined = monthlySeries[monthlySeries.length - 1];
  const latestKey = latestPoint?.month || currentYm;

  const findMonthPoint = (ym: string): MonthlyStatPoint | undefined =>
    monthlySeries.find((m) => m.month === ym);

  const prev1M = findMonthPoint(shiftYearMonth(latestKey, -1));
  const prev3M = findMonthPoint(shiftYearMonth(latestKey, -3));
  const prev6M = findMonthPoint(shiftYearMonth(latestKey, -6));
  const prev12M = findMonthPoint(shiftYearMonth(latestKey, -12));

  // Build Horizon Comparison Table (1M, 3M, 6M, 1Y)
  const horizonDefs = [
    { label: '1 Month Ago (MoM)', pt: prev1M },
    { label: '3 Months Ago (QoQ)', pt: prev3M },
    { label: '6 Months Ago', pt: prev6M },
    { label: '1 Year Ago (YoY)', pt: prev12M },
  ];

  const horizons: HorizonComparison[] = horizonDefs
    .filter((h) => h.pt && latestPoint)
    .map((h) => ({
      period: h.label,
      compareMonth: h.pt!.label,
      pastAvgPrice: h.pt!.avgSoldPrice,
      currentAvgPrice: latestPoint!.avgSoldPrice,
      changeDollar: latestPoint!.avgSoldPrice - h.pt!.avgSoldPrice,
      changePct: pctChange(latestPoint!.avgSoldPrice, h.pt!.avgSoldPrice),
      pastMedPrice: h.pt!.medSoldPrice,
      medChangePct: pctChange(latestPoint!.medSoldPrice, h.pt!.medSoldPrice),
    }));

  // --- 2. HEADLINE KPIs & MARKET TEMPERATURE ---
  const activeListingsNow = Number(activeBreakdownsRaw?.count || latestPoint?.availableCount || 0);
  const activeAvgListNow = Math.round(
    Number(activeBreakdownsRaw?.statistics?.listPrice?.avg || latestPoint?.avgListPrice || 0)
  );
  const activeMedListNow = Math.round(
    Number(activeBreakdownsRaw?.statistics?.listPrice?.med || latestPoint?.medListPrice || 0)
  );

  const snlr = latestPoint?.snlr ?? 0;
  const moi =
    latestPoint && latestPoint.closedCount > 0
      ? Number((activeListingsNow / latestPoint.closedCount).toFixed(1))
      : latestPoint?.moi ?? 0;

  let marketCondition: "Seller's Market" | 'Balanced Market' | "Buyer's Market" = 'Balanced Market';
  if (snlr > 60) marketCondition = "Seller's Market";
  else if (snlr > 0 && snlr < 40) marketCondition = "Buyer's Market";

  const soldToListRatioPct =
    latestPoint && latestPoint.avgListPrice > 0 && latestPoint.avgSoldPrice > 0
      ? Number(((latestPoint.avgSoldPrice / latestPoint.avgListPrice) * 100).toFixed(1))
      : null;

  // --- 3. PROPERTY TYPE BREAKDOWN ---
  const propSoldAgg =
    soldBreakdownsRaw?.statistics?.soldPrice?.aggregates?.details?.propertyType || {};
  const propDomAgg =
    soldBreakdownsRaw?.statistics?.daysOnMarket?.aggregates?.details?.propertyType || {};
  const propActiveCounts = activeBreakdownsRaw?.aggregates?.details?.propertyType || {};
  const propActiveListAgg =
    activeBreakdownsRaw?.statistics?.listPrice?.aggregates?.details?.propertyType || {};

  const coreResidentialTypes = [
    'Detached',
    'Semi-Detached',
    'Att/Row/Twnhouse',
    'Condo Townhouse',
    'Condo Apt',
    'Link',
    'Multiplex',
    'Duplex',
    'Triplex',
  ];

  const totalResidentialSold = coreResidentialTypes.reduce(
    (acc, t) => acc + Number(propSoldAgg[t]?.count || 0),
    0
  );

  const propertyTypes: PropertyTypeBreakdown[] = coreResidentialTypes
    .map((t) => {
      const soldCount = Number(propSoldAgg[t]?.count || 0);
      const activeCount = Number(propActiveCounts[t] || 0);
      return {
        type: t,
        label: PROPERTY_TYPE_LABELS[t] || t,
        soldCount,
        activeCount,
        avgSoldPrice: Math.round(Number(propSoldAgg[t]?.avg || 0)),
        medSoldPrice: Math.round(Number(propSoldAgg[t]?.med || 0)),
        avgListPrice: Math.round(Number(propActiveListAgg[t]?.avg || 0)),
        avgDom: Math.round(Number(propDomAgg[t]?.avg || 0)),
        sharePct:
          totalResidentialSold > 0
            ? Number(((soldCount / totalResidentialSold) * 100).toFixed(1))
            : 0,
      };
    })
    .filter((row) => row.soldCount > 0 || row.activeCount > 0)
    .sort((a, b) => b.soldCount - a.soldCount);

  // --- 4. BEDROOM BREAKDOWN (1, 2, 3, 4, 5+) ---
  const bedSoldAgg =
    soldBreakdownsRaw?.statistics?.soldPrice?.aggregates?.details?.numBedrooms || {};
  const bedDomAgg =
    soldBreakdownsRaw?.statistics?.daysOnMarket?.aggregates?.details?.numBedrooms || {};
  const bedActiveCounts = activeBreakdownsRaw?.aggregates?.details?.numBedrooms || {};
  const bedActiveListAgg =
    activeBreakdownsRaw?.statistics?.listPrice?.aggregates?.details?.numBedrooms || {};

  const bedBuckets: BedroomBreakdown[] = [];
  for (const b of ['1', '2', '3', '4']) {
    const soldCount = Number(bedSoldAgg[b]?.count || 0);
    const activeCount = Number(bedActiveCounts[b] || 0);
    if (soldCount > 0 || activeCount > 0) {
      bedBuckets.push({
        beds: b,
        label: b === '1' ? '1 Bedroom' : `${b} Bedrooms`,
        soldCount,
        activeCount,
        avgSoldPrice: Math.round(Number(bedSoldAgg[b]?.avg || 0)),
        medSoldPrice: Math.round(Number(bedSoldAgg[b]?.med || 0)),
        avgListPrice: Math.round(Number(bedActiveListAgg[b]?.avg || 0)),
        avgDom: Math.round(Number(bedDomAgg[b]?.avg || 0)),
        sharePct: 0,
      });
    }
  }

  // Combine 5+ bedrooms cleanly
  const fivePlusKeys = Object.keys({ ...bedSoldAgg, ...bedActiveCounts }).filter(
    (k) => Number(k) >= 5
  );
  if (fivePlusKeys.length > 0) {
    let soldSumCount = 0;
    let weightedSoldPrice = 0;
    let weightedDom = 0;
    let activeSumCount = 0;
    let weightedListPrice = 0;
    let medSoldSample = 0;

    for (const k of fivePlusKeys) {
      const sc = Number(bedSoldAgg[k]?.count || 0);
      const ac = Number(bedActiveCounts[k] || 0);
      soldSumCount += sc;
      weightedSoldPrice += sc * Number(bedSoldAgg[k]?.avg || 0);
      weightedDom += sc * Number(bedDomAgg[k]?.avg || 0);
      if (k === '5' && bedSoldAgg[k]?.med) {
        medSoldSample = Math.round(Number(bedSoldAgg[k].med));
      }
      activeSumCount += ac;
      weightedListPrice += ac * Number(bedActiveListAgg[k]?.avg || 0);
    }

    if (soldSumCount > 0 || activeSumCount > 0) {
      bedBuckets.push({
        beds: '5+',
        label: '5+ Bedrooms',
        soldCount: soldSumCount,
        activeCount: activeSumCount,
        avgSoldPrice: soldSumCount > 0 ? Math.round(weightedSoldPrice / soldSumCount) : 0,
        medSoldPrice:
          medSoldSample || (soldSumCount > 0 ? Math.round(weightedSoldPrice / soldSumCount) : 0),
        avgListPrice: activeSumCount > 0 ? Math.round(weightedListPrice / activeSumCount) : 0,
        avgDom: soldSumCount > 0 ? Math.round(weightedDom / soldSumCount) : 0,
        sharePct: 0,
      });
    }
  }

  const totalBedsSold = bedBuckets.reduce((acc, b) => acc + b.soldCount, 0);
  const bedrooms = bedBuckets.map((b) => ({
    ...b,
    sharePct: totalBedsSold > 0 ? Number(((b.soldCount / totalBedsSold) * 100).toFixed(1)) : 0,
  }));

  // --- 5. ALL 9 GTA CITIES COMPARISON MATRIX ---
  const citySoldAgg = multiCitySoldRaw?.statistics?.soldPrice?.aggregates?.address?.city || {};
  const cityDomAgg = multiCitySoldRaw?.statistics?.daysOnMarket?.aggregates?.address?.city || {};
  const cityActiveCounts = multiCityActiveRaw?.aggregates?.address?.city || {};
  const cityActiveListAgg =
    multiCityActiveRaw?.statistics?.listPrice?.aggregates?.address?.city || {};

  const cityComparison: CityComparisonRow[] = MARKET_CITIES.map((c) => {
    const s = citySoldAgg[c.apiCity] || {};
    const d = cityDomAgg[c.apiCity] || {};
    const l = cityActiveListAgg[c.apiCity] || {};
    const avgSold = Math.round(Number(s.avg || 0));
    const avgList = Math.round(Number(l.avg || 0));
    return {
      slug: c.slug,
      label: c.label,
      region: c.region,
      activeCount: Number(cityActiveCounts[c.apiCity] || l.count || 0),
      avgListPrice: avgList,
      medListPrice: Math.round(Number(l.med || 0)),
      soldCount: Number(s.count || 0),
      avgSoldPrice: avgSold,
      medSoldPrice: Math.round(Number(s.med || 0)),
      avgDom: Math.round(Number(d.avg || 0)),
      soldToListPct:
        avgSold > 0 && avgList > 0 ? Number(((avgSold / avgList) * 100).toFixed(1)) : null,
    };
  }).sort((a, b) => b.soldCount - a.soldCount);

  // --- 6. NEIGHBOURHOOD BREAKDOWN ---
  const hoodSoldAgg =
    soldBreakdownsRaw?.statistics?.soldPrice?.aggregates?.address?.neighborhood || {};
  const hoodDomAgg =
    soldBreakdownsRaw?.statistics?.daysOnMarket?.aggregates?.address?.neighborhood || {};
  const hoodActiveCounts = activeBreakdownsRaw?.aggregates?.address?.neighborhood || {};
  const hoodActiveListAgg =
    activeBreakdownsRaw?.statistics?.listPrice?.aggregates?.address?.neighborhood || {};

  const allHoodNames = Array.from(
    new Set([...Object.keys(hoodSoldAgg), ...Object.keys(hoodActiveCounts)])
  ).filter((n) => n && n.trim() !== '' && n.toLowerCase() !== 'none');

  const neighborhoods: NeighborhoodStatRow[] = allHoodNames
    .map((name) => ({
      neighborhood: name,
      soldCount: Number(hoodSoldAgg[name]?.count || 0),
      activeCount: Number(hoodActiveCounts[name] || 0),
      avgSoldPrice: Math.round(Number(hoodSoldAgg[name]?.avg || 0)),
      medSoldPrice: Math.round(Number(hoodSoldAgg[name]?.med || 0)),
      avgListPrice: Math.round(Number(hoodActiveListAgg[name]?.avg || 0)),
      avgDom: Math.round(Number(hoodDomAgg[name]?.avg || 0)),
    }))
    .filter((n) => n.soldCount > 0 || n.activeCount > 0)
    .sort((a, b) => b.soldCount - a.soldCount);

  return {
    hasLiveKey,
    selectedSlug,
    scopeLabel,
    regionLabel,
    latestMonthLabel: latestPoint?.label || formatMonthLabel(currentYm, false),
    latestMonthKey: latestKey,
    kpis: {
      avgSoldPrice: latestPoint?.avgSoldPrice || 0,
      avgSoldMomPct: pctChange(latestPoint?.avgSoldPrice || 0, prev1M?.avgSoldPrice),
      avgSoldYoyPct: pctChange(latestPoint?.avgSoldPrice || 0, prev12M?.avgSoldPrice),
      medSoldPrice: latestPoint?.medSoldPrice || 0,
      medSoldMomPct: pctChange(latestPoint?.medSoldPrice || 0, prev1M?.medSoldPrice),
      medSoldYoyPct: pctChange(latestPoint?.medSoldPrice || 0, prev12M?.medSoldPrice),
      minSoldPrice: latestPoint?.minSoldPrice || 0,
      maxSoldPrice: latestPoint?.maxSoldPrice || 0,
      stdDevSoldPrice: latestPoint?.stdDevSoldPrice || 0,
      totalDollarVolume: latestPoint?.totalSoldVolume || 0,
      activeListingsNow,
      activeAvailableLatestMonth: latestPoint?.availableCount || 0,
      activeYoyPct: pctChange(latestPoint?.availableCount || 0, prev12M?.availableCount),
      newListings: latestPoint?.newCount || 0,
      newMomPct: pctChange(latestPoint?.newCount || 0, prev1M?.newCount),
      newYoyPct: pctChange(latestPoint?.newCount || 0, prev12M?.newCount),
      closedSales: latestPoint?.closedCount || 0,
      closedMomPct: pctChange(latestPoint?.closedCount || 0, prev1M?.closedCount),
      closedYoyPct: pctChange(latestPoint?.closedCount || 0, prev12M?.closedCount),
      avgDom: latestPoint?.avgDom || 0,
      medDom: latestPoint?.medDom || 0,
      domDiffYoy:
        latestPoint && prev12M && prev12M.avgDom > 0
          ? latestPoint.avgDom - prev12M.avgDom
          : null,
      avgListPrice: activeAvgListNow,
      medListPrice: activeMedListNow,
      soldToListRatioPct,
      snlr,
      moi,
      marketCondition,
    },
    monthlySeries,
    horizons,
    propertyTypes,
    bedrooms,
    cityComparison,
    neighborhoods,
  };
}

export async function getNeighborhoodStatsDashboard(
  rawCitySlug: string,
  rawNeighborhoodSlug: string
): Promise<NeighborhoodDashboardData | null> {
  const normalizedCity = (rawCitySlug || '').toLowerCase().trim();
  const city = MARKET_CITIES.find((c) => c.slug === normalizedCity);
  if (!city) return null;

  const normalizedHoodSlug = (rawNeighborhoodSlug || '').toLowerCase().trim();
  if (!normalizedHoodSlug) return null;

  // 1. Fetch city dashboard to get all neighbourhoods and match the exact official name
  const cityDashboard = await getMarketStatsDashboard(city.slug);
  const matchedHoodRow = cityDashboard.neighborhoods.find(
    (n) => slugifyNeighborhood(n.neighborhood) === normalizedHoodSlug
  );

  if (!matchedHoodRow) return null;
  const neighborhoodName = matchedHoodRow.neighborhood;
  const neighborhoodSlug = slugifyNeighborhood(neighborhoodName);
  const sisterNeighborhoods = cityDashboard.neighborhoods.filter(
    (n) => n.neighborhood !== neighborhoodName
  );

  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const minSoldDate = oneYearAgo.toISOString().split('T')[0];

  const baseClassFilter = 'type=Sale&class=residential&class=condo&listings=false';
  const hoodParams = `city=${encodeURIComponent(city.apiCity)}&neighborhood=${encodeURIComponent(neighborhoodName)}`;

  // 2. Fetch hyper-local Repliers data in parallel
  const [monthlyRaw, soldTypesRaw, activeTypesRaw] = await Promise.all([
    fetchRepliersJson(
      `${hoodParams}&${baseClassFilter}&status=A&status=U&statistics=avg-soldPrice,med-soldPrice,min-soldPrice,max-soldPrice,sum-soldPrice,sd-soldPrice,avg-listPrice,med-listPrice,avg-daysOnMarket,med-daysOnMarket,cnt-available,cnt-closed,cnt-new,grp-mth`
    ),
    fetchRepliersJson(
      `${hoodParams}&${baseClassFilter}&status=U&lastStatus=Sld&minSoldDate=${minSoldDate}&aggregates=details.propertyType&aggregateStatistics=true&statistics=avg-soldPrice,med-soldPrice,avg-daysOnMarket,cnt-closed`
    ),
    fetchRepliersJson(
      `${hoodParams}&${baseClassFilter}&status=A&aggregates=details.propertyType&aggregateStatistics=true&statistics=avg-listPrice,med-listPrice,avg-daysOnMarket`
    ),
  ]);

  const hasLiveKey = Boolean(monthlyRaw);

  // 3. Parse Monthly Time-Series
  const stats = monthlyRaw?.statistics || {};
  const soldMthMap: Record<string, any> = stats.soldPrice?.mth || {};
  const listMthMap: Record<string, any> = stats.listPrice?.mth || {};
  const domMthMap: Record<string, any> = stats.daysOnMarket?.mth || {};
  const availMthMap: Record<string, any> = stats.available?.mth || {};
  const closedMthMap: Record<string, any> = stats.closed?.mth || {};
  const newMthMap: Record<string, any> = stats.new?.mth || {};

  const allMonthKeys = Array.from(
    new Set([
      ...Object.keys(soldMthMap),
      ...Object.keys(closedMthMap),
      ...Object.keys(newMthMap),
      ...Object.keys(availMthMap),
    ])
  ).sort();

  const now = new Date();
  const currentYm = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const isEarlyInMonth = now.getUTCDate() < 27;

  let qualifiedMonthKeys = [...allMonthKeys];
  if (isEarlyInMonth && qualifiedMonthKeys.length > 0) {
    const lastKey = qualifiedMonthKeys[qualifiedMonthKeys.length - 1];
    if (lastKey === currentYm) {
      qualifiedMonthKeys.pop();
    }
  }

  // Monthly points
  const rawMonthlyPoints: MonthlyStatPoint[] = qualifiedMonthKeys.map((ym) => {
    const s = soldMthMap[ym] || {};
    const l = listMthMap[ym] || {};
    const d = domMthMap[ym] || {};
    const cl = closedMthMap[ym] || {};
    const nw = newMthMap[ym] || {};
    const av = availMthMap[ym] || {};

    const closedCount = Number(cl.count || s.count || 0);
    const newCount = Number(nw.count || 0);
    const availableCount = Number(av.count || 0);

    const snlr = newCount > 0 ? Number(((closedCount / newCount) * 100).toFixed(1)) : 0;
    const moi = closedCount > 0 ? Number((availableCount / closedCount).toFixed(1)) : 0;

    return {
      month: ym,
      label: formatMonthLabel(ym, false),
      shortLabel: formatMonthLabel(ym, true),
      avgSoldPrice: Math.round(Number(s.avg || 0)),
      medSoldPrice: Math.round(Number(s.med || 0)),
      minSoldPrice: Math.round(Number(s.min || 0)),
      maxSoldPrice: Math.round(Number(s.max || 0)),
      totalSoldVolume: Math.round(Number(s.sum || 0)),
      stdDevSoldPrice: Math.round(Number(s.sd || 0)),
      avgListPrice: Math.round(Number(l.avg || 0)),
      medListPrice: Math.round(Number(l.med || 0)),
      closedCount,
      newCount,
      availableCount,
      avgDom: Math.round(Number(d.avg || 0)),
      medDom: Math.round(Number(d.med || 0)),
      snlr,
      moi,
      momPriceChangePct: null,
    };
  });

  const monthlySeries: MonthlyStatPoint[] = rawMonthlyPoints.map((pt, idx, arr) => {
    const prev = idx > 0 ? arr[idx - 1] : undefined;
    return {
      ...pt,
      momPriceChangePct: pctChange(pt.avgSoldPrice, prev?.avgSoldPrice),
    };
  });

  const latestPoint = monthlySeries[monthlySeries.length - 1];
  const prev1M = monthlySeries.length >= 2 ? monthlySeries[monthlySeries.length - 2] : undefined;
  const prev12M = monthlySeries.length >= 13 ? monthlySeries[monthlySeries.length - 13] : undefined;

  // Active listings count & list prices
  const activeListingsNow = matchedHoodRow.activeCount;
  const activeAvgListNow = matchedHoodRow.avgListPrice || (latestPoint?.avgListPrice || 0);
  const activeMedListNow = latestPoint?.medListPrice || activeAvgListNow;

  // Market Condition Calculation
  const latestSnlr = latestPoint?.snlr ?? 0;
  let marketCondition: "Seller's Market" | 'Balanced Market' | "Buyer's Market" = 'Balanced Market';
  if (latestSnlr > 55) {
    marketCondition = "Seller's Market";
  } else if (latestSnlr < 40 && latestSnlr > 0) {
    marketCondition = "Buyer's Market";
  }

  const soldToListRatioPct =
    matchedHoodRow.avgSoldPrice > 0 && activeAvgListNow > 0
      ? Number(((matchedHoodRow.avgSoldPrice / activeAvgListNow) * 100).toFixed(1))
      : null;

  // 4. Property Type Breakdown
  const soldTypeAgg =
    soldTypesRaw?.statistics?.soldPrice?.aggregates?.details?.propertyType || {};
  const soldTypeDom =
    soldTypesRaw?.statistics?.daysOnMarket?.aggregates?.details?.propertyType || {};
  const activeTypeAgg =
    activeTypesRaw?.statistics?.listPrice?.aggregates?.details?.propertyType || {};
  const activeTypeCounts = activeTypesRaw?.aggregates?.details?.propertyType || {};

  const allTypes = Array.from(
    new Set([...Object.keys(soldTypeAgg), ...Object.keys(activeTypeCounts)])
  );

  const totalSoldInTypes = allTypes.reduce(
    (acc, t) => acc + Number(soldTypeAgg[t]?.count || 0),
    0
  );

  const propertyTypes: PropertyTypeBreakdown[] = allTypes
    .map((rawType) => {
      const s = soldTypeAgg[rawType] || {};
      const d = soldTypeDom[rawType] || {};
      const l = activeTypeAgg[rawType] || {};
      const soldCount = Number(s.count || 0);
      const activeCount = Number(activeTypeCounts[rawType] || l.count || 0);
      const sharePct =
        totalSoldInTypes > 0 ? Number(((soldCount / totalSoldInTypes) * 100).toFixed(1)) : 0;

      return {
        type: rawType,
        label: PROPERTY_TYPE_LABELS[rawType] || rawType,
        soldCount,
        activeCount,
        avgSoldPrice: Math.round(Number(s.avg || 0)),
        medSoldPrice: Math.round(Number(s.med || 0)),
        avgListPrice: Math.round(Number(l.avg || 0)),
        avgDom: Math.round(Number(d.avg || 0)),
        sharePct,
      };
    })
    .filter((pt) => pt.soldCount > 0 || pt.activeCount > 0)
    .sort((a, b) => b.soldCount - a.soldCount);

  // Effective KPIs combining latest month and trailing 12M row
  const effectiveAvgSold =
    latestPoint && latestPoint.avgSoldPrice > 0
      ? latestPoint.avgSoldPrice
      : matchedHoodRow.avgSoldPrice;
  const effectiveMedSold =
    latestPoint && latestPoint.medSoldPrice > 0
      ? latestPoint.medSoldPrice
      : matchedHoodRow.medSoldPrice;
  const effectiveAvgDom =
    latestPoint && latestPoint.avgDom > 0 ? latestPoint.avgDom : matchedHoodRow.avgDom;

  return {
    hasLiveKey,
    city,
    neighborhoodName,
    neighborhoodSlug,
    scopeLabel: `${neighborhoodName}, ${city.label}`,
    regionLabel: city.region,
    latestMonthLabel: latestPoint?.label || formatMonthLabel(currentYm, false),
    latestMonthKey: latestPoint?.month || currentYm,
    kpis: {
      avgSoldPrice: effectiveAvgSold,
      avgSoldMomPct: pctChange(effectiveAvgSold, prev1M?.avgSoldPrice),
      avgSoldYoyPct: pctChange(effectiveAvgSold, prev12M?.avgSoldPrice),
      medSoldPrice: effectiveMedSold,
      medSoldMomPct: pctChange(effectiveMedSold, prev1M?.medSoldPrice),
      medSoldYoyPct: pctChange(effectiveMedSold, prev12M?.medSoldPrice),
      minSoldPrice: latestPoint?.minSoldPrice || 0,
      maxSoldPrice: latestPoint?.maxSoldPrice || 0,
      totalDollarVolume: latestPoint?.totalSoldVolume || 0,
      activeListingsNow,
      newListings: latestPoint?.newCount || 0,
      closedSales: latestPoint?.closedCount || 0,
      avgDom: effectiveAvgDom,
      medDom: latestPoint?.medDom || effectiveAvgDom,
      avgListPrice: activeAvgListNow,
      medListPrice: activeMedListNow,
      soldToListRatioPct,
      snlr: latestSnlr,
      moi: latestPoint?.moi || 0,
      marketCondition,
    },
    monthlySeries,
    propertyTypes,
    sisterNeighborhoods,
  };
}


