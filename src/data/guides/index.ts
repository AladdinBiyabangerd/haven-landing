import type { SolutionSlug } from '@/data/solutions/types'
import type { Locale } from '@/i18n/config'
import { guidesAz, guidesHubAz } from './az'
import { guidesEn, guidesHubEn } from './en'
import { guidesRu, guidesHubRu } from './ru'
import {
  GUIDE_SLUGS,
  TEASER_GUIDE_SLUGS,
  TEASER_GUIDE_SLUGS_RU,
  type GuideCopy,
  type GuideSlug,
  type GuidesHubCopy,
} from './types'

/** Commercial solution page → informational guide (avoids cannibalization). */
export const SOLUTION_GUIDE_MAP: Partial<Record<SolutionSlug, GuideSlug>> = {
  gaming: 'gaming-club-management',
  karaoke: 'karaoke-room-booking',
  billiards: 'billiards-club-management',
  lounge: 'room-lounge-management',
  antikafe: 'antikafe-management-system',
  pos: 'club-pos-terminal-selection',
  reservations: 'club-pos-vs-excel',
}

/**
 * Soft “looking for an alternative?” links on solution pages.
 * Keep 1–3 comparison guides per solution; educational guide stays in SOLUTION_GUIDE_MAP.
 */
export const SOLUTION_ALT_GUIDES: Partial<Record<SolutionSlug, GuideSlug[]>> = {
  gaming: [
    'langame-alternative',
    'club-timer-alternative',
    'pancafe-alternative',
  ],
  karaoke: ['restaurant-pos-vs-karaoke-system', 'dine-alternative', 'fazilat-pos-alternative'],
  billiards: [
    'billiards-software-comparison',
    'billiards-hourly-rates',
    'bcms-alternative',
  ],
  lounge: ['kaktus-alternative', 'affordable-club-pos', 'azerbaijan-pos-systems-comparison'],
  antikafe: [
    'antikafe-management-system',
    'how-to-open-anticafe',
    'anticafe-rent-cost-calculation',
  ],
  pos: [
    'club-pos-vs-excel',
    'affordable-club-pos',
    'kassa-az-alternative',
    'azerbaijan-pos-systems-comparison',
  ],
  reservations: ['club-pos-vs-excel', 'kaktus-alternative', 'dine-alternative'],
  inventory: ['club-pos-vs-excel', 'kassa-az-alternative'],
}

/** CIS-first alt guides for /ru solution pages. */
export const SOLUTION_ALT_GUIDES_RU: Partial<Record<SolutionSlug, GuideSlug[]>> = {
  gaming: [
    'playstation-club-software',
    'ps-club-software-comparison',
    'langame-alternative',
    'gameclub-alternative',
  ],
  karaoke: ['restaurant-pos-vs-karaoke-system', 'iiko-alternative-clubs', 'karaoke-booking-system'],
  billiards: [
    'billiards-software-comparison',
    'biliardo-kz-alternative',
    'billiardpos-alternative',
  ],
  lounge: ['restaurant-pos-vs-karaoke-system', 'iiko-alternative-clubs', 'club-pos-vs-excel'],
  antikafe: [
    'antikafe-management-system',
    'how-to-open-anticafe',
    'anticafe-rent-cost-calculation',
  ],
  pos: ['club-pos-vs-excel', 'affordable-club-pos', 'iiko-alternative-clubs'],
  reservations: ['club-pos-vs-excel', 'karaoke-booking-system', 'billiards-table-booking'],
  inventory: ['club-pos-vs-excel', 'affordable-club-pos'],
}

export function teaserGuideSlugs(locale: Locale): readonly GuideSlug[] {
  return (locale === 'ru' ? TEASER_GUIDE_SLUGS_RU : TEASER_GUIDE_SLUGS) as readonly GuideSlug[]
}

export function altGuidesForSolution(locale: Locale, solutionSlug: SolutionSlug): GuideSlug[] {
  const map = locale === 'ru' ? SOLUTION_ALT_GUIDES_RU : SOLUTION_ALT_GUIDES
  return map[solutionSlug] ?? []
}

/** Named / category comparison guides (Phase C competitor track). */
export const COMPARISON_GUIDE_SLUGS = [
  'cuedesk-alternative',
  'billiardpos-alternative',
  'bcms-alternative',
  'biliardo-kz-alternative',
  'billiards-software-comparison',
  'ps-club-software-comparison',
  'club-pos-vs-excel',
  'iiko-alternative-clubs',
  'clopos-alternative',
  'dine-alternative',
  'restomas-alternative',
  'minupos-alternative',
  'robotpos-alternative',
  'affordable-club-pos',
  'restaurant-pos-vs-karaoke-system',
  'playstation-cafe-software-alternative',
  'izi-alternative',
  'langame-alternative',
  'club-timer-alternative',
  'pancafe-alternative',
  'akinsoft-alternative',
  'hasansoft-alternative',
  'tendir-alternative',
  'smartapp-alternative',
  'gameclub-alternative',
  'cafesynk-alternative',
  'kaktus-alternative',
  'resto-az-alternative',
  'fazilat-pos-alternative',
  'smartpos-alternative',
  'kassa-az-alternative',
  'baza-market-alternative',
  'azerbaijan-pos-systems-comparison',
] as const satisfies readonly GuideSlug[]

const RELATED_COMPARISON: Partial<Record<GuideSlug, GuideSlug[]>> = {
  'club-pos-vs-excel': ['affordable-club-pos', 'iiko-alternative-clubs'],
  'iiko-alternative-clubs': ['clopos-alternative', 'azerbaijan-pos-systems-comparison'],
  'clopos-alternative': ['dine-alternative', 'fazilat-pos-alternative'],
  'dine-alternative': ['minupos-alternative', 'smartpos-alternative'],
  'restomas-alternative': ['dine-alternative', 'clopos-alternative'],
  'minupos-alternative': ['affordable-club-pos', 'kassa-az-alternative'],
  'robotpos-alternative': ['affordable-club-pos', 'iiko-alternative-clubs'],
  'affordable-club-pos': ['azerbaijan-pos-systems-comparison', 'club-pos-vs-excel'],
  'restaurant-pos-vs-karaoke-system': ['dine-alternative', 'iiko-alternative-clubs'],
  'playstation-cafe-software-alternative': [
    'ps-club-software-comparison',
    'pancafe-alternative',
    'club-timer-alternative',
  ],
  'izi-alternative': ['langame-alternative', 'playstation-cafe-software-alternative'],
  'langame-alternative': ['izi-alternative', 'gameclub-alternative', 'ps-club-software-comparison'],
  'club-timer-alternative': ['pancafe-alternative', 'ps-club-software-comparison'],
  'pancafe-alternative': ['club-timer-alternative', 'hasansoft-alternative'],
  'akinsoft-alternative': ['club-timer-alternative', 'pancafe-alternative'],
  'hasansoft-alternative': ['pancafe-alternative', 'club-timer-alternative'],
  'tendir-alternative': ['smartapp-alternative', 'gameclub-alternative'],
  'smartapp-alternative': ['tendir-alternative', 'gameclub-alternative'],
  'gameclub-alternative': ['cafesynk-alternative', 'ps-club-software-comparison'],
  'cafesynk-alternative': ['gameclub-alternative', 'club-timer-alternative'],
  'kaktus-alternative': ['club-pos-vs-excel', 'affordable-club-pos'],
  'resto-az-alternative': ['clopos-alternative', 'baza-market-alternative'],
  'fazilat-pos-alternative': ['smartpos-alternative', 'azerbaijan-pos-systems-comparison'],
  'smartpos-alternative': ['fazilat-pos-alternative', 'kassa-az-alternative'],
  'kassa-az-alternative': ['club-pos-vs-excel', 'affordable-club-pos'],
  'baza-market-alternative': ['resto-az-alternative', 'affordable-club-pos'],
  'azerbaijan-pos-systems-comparison': ['iiko-alternative-clubs', 'fazilat-pos-alternative'],
  'heselo-pricing': ['affordable-club-pos', 'club-pos-vs-excel'],
  'ps-club-software-comparison': [
    'playstation-club-software',
    'gameclub-alternative',
    'club-timer-alternative',
  ],
  'how-to-open-billiards-club': ['billiards-hourly-rates', 'billiards-software-comparison'],
  'club-revenue-control': ['ps-club-software-comparison', 'ps-club-tariffs'],
  'ps-club-tariffs': ['ps-club-software-comparison', 'club-revenue-control'],
  'how-to-open-anticafe': ['anticafe-rent-cost-calculation', 'club-revenue-control'],
  'anticafe-rent-cost-calculation': ['how-to-open-anticafe', 'club-revenue-control'],
  'cuedesk-alternative': ['billiards-software-comparison', 'billiardpos-alternative'],
  'billiardpos-alternative': ['billiards-software-comparison', 'cuedesk-alternative'],
  'bcms-alternative': ['billiards-software-comparison', 'biliardo-kz-alternative'],
  'biliardo-kz-alternative': ['billiards-software-comparison', 'cuedesk-alternative'],
  'billiards-software-comparison': [
    'cuedesk-alternative',
    'billiardpos-alternative',
    'bcms-alternative',
    'biliardo-kz-alternative',
    'billiards-hourly-rates',
  ],
  'billiards-hourly-rates': ['billiards-table-booking', 'billiards-club-management'],
}

const byLocale: Record<Locale, { hub: GuidesHubCopy; items: GuideCopy[] }> = {
  az: { hub: guidesHubAz, items: guidesAz },
  en: { hub: guidesHubEn, items: guidesEn },
  ru: { hub: guidesHubRu, items: guidesRu },
}

export {
  GUIDE_SLUGS,
  TEASER_GUIDE_SLUGS,
  TEASER_GUIDE_SLUGS_RU,
  type GuideSlug,
  type GuideCopy,
  type GuidesHubCopy,
}

export function getGuides(locale: Locale): GuideCopy[] {
  const items = byLocale[locale].items
  return GUIDE_SLUGS.map((slug) => items.find((item) => item.slug === slug)).filter(
    (item): item is GuideCopy => Boolean(item),
  )
}

export function getComparisonGuides(locale: Locale): GuideCopy[] {
  return COMPARISON_GUIDE_SLUGS.map((slug) => getGuide(locale, slug)).filter(
    (item): item is GuideCopy => Boolean(item),
  )
}

export function getEducationalGuides(locale: Locale): GuideCopy[] {
  const comparison = new Set<string>(COMPARISON_GUIDE_SLUGS)
  return getGuides(locale).filter((item) => !comparison.has(item.slug))
}

export function getGuidesHub(locale: Locale): GuidesHubCopy {
  return byLocale[locale].hub
}

export function getGuide(locale: Locale, slug: string): GuideCopy | undefined {
  return byLocale[locale].items.find((item) => item.slug === slug)
}

export function getGuideForSolution(locale: Locale, solutionSlug: string): GuideCopy | undefined {
  const guideSlug = SOLUTION_GUIDE_MAP[solutionSlug as SolutionSlug]
  return guideSlug ? getGuide(locale, guideSlug) : undefined
}

export function getAltGuidesForSolution(locale: Locale, solutionSlug: string): GuideCopy[] {
  const slugs = altGuidesForSolution(locale, solutionSlug as SolutionSlug)
  return slugs.map((slug) => getGuide(locale, slug)).filter((item): item is GuideCopy => Boolean(item))
}

export function getRelatedComparisonGuides(locale: Locale, slug: GuideSlug): GuideCopy[] {
  const related = RELATED_COMPARISON[slug] ?? []
  return related.map((s) => getGuide(locale, s)).filter((item): item is GuideCopy => Boolean(item))
}

export function isGuideSlug(value: string): value is GuideSlug {
  return (GUIDE_SLUGS as readonly string[]).includes(value)
}

export function isComparisonGuideSlug(value: string): boolean {
  return (COMPARISON_GUIDE_SLUGS as readonly string[]).includes(value)
}
