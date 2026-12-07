// Analytics: Cloudflare Web Analytics (cookieless page views) + Google Analytics 4 (events).
// Live site only, so local dev/preview isn't counted. Neither sends the URL #hash,
// so scenes and greetings never leave the page.

type Gtag = (...a: unknown[]) => void
const w = window as unknown as { dataLayer?: unknown[]; gtag?: Gtag }
const LIVE = location.hostname === 'snowglobe.bater.app'

export function initAnalytics() {
  if (!LIVE) return

  const cf = document.createElement('script')
  cf.defer = true
  cf.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  cf.dataset.cfBeacon = JSON.stringify({ token: '9044b4af50314e83a2ef7e72a6b95a05' })
  document.head.append(cf)

  // Google tag container (GA4 config lives in GA admin).
  w.dataLayer = w.dataLayer || []
  // Must push the real `arguments` object, as Google's snippet does.
  w.gtag = function () { w.dataLayer!.push(arguments) } // eslint-disable-line prefer-rest-params
  w.gtag('js', new Date())
  const g = document.createElement('script')
  g.async = true
  g.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NZQ9HCTN'
  document.head.append(g)
}

/** Send a GA4 event. No-op off the live site; never throws. */
export function track(event: string, params: Record<string, string | number> = {}) {
  try {
    w.gtag?.('event', event, params)
  } catch {
    /* analytics must never break the app */
  }
}
