import { PRIMARY_SOLUTION_SLUGS } from '@/data/solutions/types'

/**
 * First-touch UTM campaign helpers (browser).
 * Capture once per tab session; do not overwrite a non-empty first touch.
 */

export const CAMPAIGN_STORAGE_KEY = 'heselo.campaign'

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'] as const
type CampaignParams = Partial<Record<(typeof UTM_KEYS)[number], string>>
type FirstTouch = CampaignParams & {
  entry_path: string
  entry_source?: 'google' | 'yandex'
  entry_medium?: 'organic'
}

/** Map inbound utm_source → contact form heardFrom value. */
const UTM_SOURCE_TO_HEARD_FROM: Record<string, string> = {
  chatgpt: 'chatgpt',
  openai: 'chatgpt',
  ai: 'chatgpt',
  copilot: 'chatgpt',
  perplexity: 'perplexity',
  gemini: 'gemini',
  bard: 'gemini',
  google: 'google',
  gsc: 'google',
  producthunt: 'producthunt',
  instagram: 'social',
  facebook: 'social',
  linkedin: 'social',
  social: 'social',
  tiktok: 'social',
  quora: 'other',
}

// Only campaign codes, never raw free text. Extend this vocabulary for new ad tags.
const campaignCodes = new Set([
  ...Object.keys(UTM_SOURCE_TO_HEARD_FROM),
  'yandex', 'ya', 'direct', 'googleads', 'adwords', 'meta', 'fb', 'ig', 'bing', 'newsletter',
  'telegram', 'whatsapp', 'partner', 'referral', 'email', 'paid', 'search', 'display', 'organic',
  'cpc', 'ppc', 'cpm', 'ads', 'ad', 'banner', 'video', 'story', 'stories', 'reels', 'feed',
  'brand', 'nonbrand', 'retargeting', 'promo', 'offer', 'trial', 'demo', 'signup', 'launch',
  'winter', 'summer', 'spring', 'autumn', 'fall', 'sale', 'test', 'campaign', 'a', 'b',
  'az', 'ru', 'en', 'kz', 'by', 'uz', 'cis', 'baku', 'heselo', 'ps', 'ps5', 'playstation',
  ...PRIMARY_SOLUTION_SLUGS, 'club', 'clubs', 'pos', 'software', 'traffic', 'leads', 'conversion',
  'black', 'friday', 'new', 'year', 'discount', 'paidsearch', 'creative',
  'pricing', 'hero', 'header', 'footer', 'mobile', 'desktop', 'cta', 'клуб', 'бильярд', 'касса',
])

// Exact public, non-personal campaign labels can also be registered at build time.
const approvedLabels = new Set(
  String(import.meta.env.PUBLIC_HESELO_CAMPAIGN_LABELS || '').split(',').map((label) => label.trim()),
)

function campaignCode(value: unknown): value is string {
  if (typeof value !== 'string' || !value || value.length > 80) return false
  if (!/\p{L}/u.test(value) || /[@+]|\d{5,}|(?:otp|password|email|phone)/i.test(value)) return false
  if (approvedLabels.has(value)) return true
  return value.toLowerCase().split(/[-_. ]/).every((part) =>
    campaignCodes.has(part) || /^(?:20[2-3]\d|[a-z]?\d{1,2})$/.test(part),
  )
}

function cleanCampaign(input: CampaignParams): CampaignParams {
  const out: CampaignParams = {}
  if (input.utm_source?.toLowerCase() === 'landing' || input.utm_medium?.toLowerCase() === 'cta') return out
  for (const key of UTM_KEYS) {
    const value = input[key]
    if (campaignCode(value)) out[key] = value
  }
  return out
}

export function parseCampaignFromSearch(search: string): CampaignParams {
  const params = new URLSearchParams(search)
  return cleanCampaign(Object.fromEntries(UTM_KEYS.map((key) => [key, params.get(key)?.trim()])))
}

export function heardFromFromUtmSource(source?: string): string | undefined {
  return source ? UTM_SOURCE_TO_HEARD_FROM[source.toLowerCase()] : undefined
}

function organicSource(referrer: string): FirstTouch['entry_source'] {
  if (!referrer || !URL.canParse(referrer)) return
  const host = new URL(referrer).hostname
  if (/^(www\.)?google\.(com|az|ru|kz|by|uz|com\.tr)$/.test(host)) return 'google'
  if (/^(www\.)?(yandex\.(com|az|ru|kz|by|uz|com\.tr)|ya\.ru)$/.test(host)) return 'yandex'
}

function readStoredCampaign(): FirstTouch | null {
  try {
    const raw = sessionStorage.getItem(CAMPAIGN_STORAGE_KEY)
    if (!raw) return null
    const stored = JSON.parse(raw)
    if (typeof stored?.entry_path !== 'string' || !/^\/(az|en|ru)\/(?:[a-z0-9-]+\/)*$/.test(stored.entry_path)) return null
    const first: FirstTouch = { entry_path: stored.entry_path, ...cleanCampaign(stored) }
    if (stored.entry_source === 'google' || stored.entry_source === 'yandex') {
      first.entry_source = stored.entry_source
      first.entry_medium = 'organic'
    }
    return first
  } catch {
    // Storage may be blocked, corrupt or unavailable in private browsing.
    return null
  }
}

export function captureCampaignFromLocation(): FirstTouch {
  const existing = readStoredCampaign()
  if (existing) return existing
  // Canonical path comes from the generated page, never from query or hash.
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  const entry_path = canonical ? new URL(canonical.href).pathname : '/'
  const first: FirstTouch = { entry_path, ...parseCampaignFromSearch(location.search) }
  const source = organicSource(document.referrer)
  const query = new URLSearchParams(location.search)
  const paidClick = ['gclid', 'yclid', 'gbraid', 'wbraid'].some((key) => query.has(key))
  if (source && !paidClick && !first.utm_source && !first.utm_medium && !first.utm_campaign) {
    first.entry_source = source
    first.entry_medium = 'organic'
  }
  try {
    sessionStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(first))
  } catch {
    // Still pass this visit to the app when storage is disabled.
  }
  return first
}

export function selectionParams(plan: string | null, venue: string | null, period?: string | null) {
  const fields: Record<string, string> = {}
  if (plan && ['starter', 'plus', 'pro', 'custom'].includes(plan)) fields.plan = plan
  if (venue && (venue === 'other' || PRIMARY_SOLUTION_SLUGS.some((slug) => slug === venue))) fields.venue_type = venue
  if (period === 'monthly' || period === 'annual') fields.period = period
  return fields
}
