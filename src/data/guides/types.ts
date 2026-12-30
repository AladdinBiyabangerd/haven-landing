import type { Locale } from '@/i18n/config'
import type { SolutionSlug } from '@/data/solutions/types'

export const GUIDE_SLUGS = [
  'gaming-club-management',
  'karaoke-room-booking',
  'billiards-club-management',
  'antikafe-management-system',
  'room-lounge-management',
  'playstation-club-software',
  'billiards-table-booking',
  'karaoke-booking-system',
  'club-pos-vs-excel',
  // Phase C3 keyword-gap educational
  'how-to-open-playstation-club',
  'club-pos-terminal-selection',
  'game-hall-automation',
  'karaoke-club-business-plan',
  'anticafe-rent-cost-calculation',
  // RU/CIS educational + comparison (2026-10)
  'ps-club-software-comparison',
  'how-to-open-billiards-club',
  'club-revenue-control',
  'ps-club-tariffs',
  'how-to-open-anticafe',
  'billiards-hourly-rates',
  // Billiards-native competitors (2026-10)
  'cuedesk-alternative',
  'billiardpos-alternative',
  'bcms-alternative',
  'biliardo-kz-alternative',
  'billiards-software-comparison',
  // Phase C comparison / alternative intent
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
  // Phase C4 keyword-gap comparisons
  'fazilat-pos-alternative',
  'smartpos-alternative',
  'kassa-az-alternative',
  'baza-market-alternative',
  'azerbaijan-pos-systems-comparison',
  'heselo-pricing',
] as const

/** Default (AZ/EN) teaser order — AZ POS landscape OK. */
export const TEASER_GUIDE_SLUGS = [
  'gaming-club-management',
  'karaoke-room-booking',
  'how-to-open-playstation-club',
  'playstation-club-software',
  'club-pos-vs-excel',
  'iiko-alternative-clubs',
  'azerbaijan-pos-systems-comparison',
  'affordable-club-pos',
] as const

/** CIS-first teasers for /ru — no AZ-only POS hub links. */
export const TEASER_GUIDE_SLUGS_RU = [
  'ps-club-software-comparison',
  'how-to-open-playstation-club',
  'club-revenue-control',
  'playstation-club-software',
  'langame-alternative',
  'gameclub-alternative',
  'club-pos-vs-excel',
  'karaoke-booking-system',
] as const

export type GuideSlug = (typeof GUIDE_SLUGS)[number]

export type VendorFact = {
  vendor: string
  source: `https://${string}`
  featureSource?: `https://${string}`
  checked: `${number}-${number}-${number}`
  price: string | null
  currency: string | null
  trialDays: number | null
  details: Record<Locale, {
    unit: string | null
    hardware: string | null
    features: string
  }>
}

export type GuideCopy = {
  slug: GuideSlug
  shortTitle: string
  h1: string
  seoTitle: string
  seoDescription: string
  keywords: string[]
  datePublished: string
  dateModified: string
  intro: string
  sections: Array<{
    id: string
    title: string
    paragraphs: string[]
    bullets?: string[]
    comparison?: { venue: 'gaming' | 'billiards'; vendors: VendorFact[] }
    /** Optional comparison / feature table rendered under paragraphs and bullets */
    table?: {
      headers: string[]
      rows: string[][]
    }
  }>
  faq: Array<{ q: string; a: string }>
  relatedSolutions: SolutionSlug[]
  ctaTitle: string
  ctaBody: string
}

export type GuidesHubCopy = {
  eyebrow: string
  h1: string
  intro: string
  seoTitle: string
  seoDescription: string
  keywords: string[]
  cardCta: string
  /** Primary card grid on the hub (start-here set). */
  featuredTitle: string
  /** Expandable list of remaining guides (crawlable links, less visual noise). */
  moreTitle: string
}
