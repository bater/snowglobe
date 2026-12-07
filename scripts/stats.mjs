#!/usr/bin/env node
// Print Snowglobe Studio usage from Google Analytics 4.
//   pnpm stats        → last 7 days + realtime (last 30 min)
//   pnpm stats 28     → last 28 days
// Auth: your gcloud login impersonates a read-only service account (no key files).
import { execFileSync } from 'node:child_process'

const PROPERTY = '567718237'
const SA = 'snowglobe-stats@baterwebapp.iam.gserviceaccount.com'
const days = Number(process.argv[2]) || 7

const token = execFileSync('gcloud', [
  'auth', 'print-access-token',
  `--impersonate-service-account=${SA}`,
  '--scopes=https://www.googleapis.com/auth/analytics.readonly',
], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

async function run(kind, body) {
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${PROPERTY}:${kind}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error?.message ?? res.statusText)
  return (json.rows ?? []).map((r) => [
    ...(r.dimensionValues ?? []).map((v) => v.value),
    ...r.metricValues.map((v) => Number(v.value)),
  ])
}

const range = [{ startDate: `${days - 1}daysAgo`, endDate: 'today' }]
const shareFilter = { filter: { fieldName: 'eventName', stringFilter: { value: 'share' } } }

const FUNNEL = [
  ['create_start', 'Started making a gift'],
  ['template_pick', '  used a template'],
  ['preview', 'Previewed it'],
  ['share', 'Sent a link (confirmed)'],
  ['gift_view', 'Gift link opened'],
  ['gift_open', 'Gift unwrapped'],
  ['card_view', 'Card seen'],
  ['send_back', 'Tapped "make one back"'],
  ['make_own', 'Made their own'],
]
const replies = await run('runReport', {
  dateRanges: range, dimensions: [{ name: 'customEvent:source' }], metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }], dimensionFilter: shareFilter,
}).catch(() => []) // needs the "source" custom dimension
const giftViews = await run('runReport', {
  dateRanges: range, dimensions: [{ name: 'customEvent:locked' }], metrics: [{ name: 'eventCount' }],
  dimensionFilter: { filter: { fieldName: 'eventName', stringFilter: { value: 'gift_view' } } },
}).catch(() => []) // needs the "locked" custom dimension
const [totals, shares, daily, live, events] = await Promise.all([
  run('runReport', { dateRanges: range, metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }] }),
  run('runReport', { dateRanges: range, dimensions: [{ name: 'customEvent:method' }], metrics: [{ name: 'eventCount' }], dimensionFilter: shareFilter })
    .catch(() => run('runReport', { dateRanges: range, metrics: [{ name: 'eventCount' }], dimensionFilter: shareFilter }).then((r) => r.map((x) => ['(all)', ...x]))),
  run('runReport', { dateRanges: range, dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }, { name: 'eventCount' }], dimensionFilter: shareFilter }),
  run('runRealtimeReport', { dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }] }),
  run('runReport', {
    dateRanges: range,
    dimensions: [{ name: 'eventName' }],
    metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }],
    dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: FUNNEL.map(([e]) => e) } } },
  }),
])

const [users = 0, sessions = 0, views = 0] = totals[0] ?? []
const shareTotal = shares.reduce((n, r) => n + r[1], 0)
console.log(`\n❄  Snowglobe Studio — last ${days} day${days > 1 ? 's' : ''} (GA reports lag a few hours)\n`)
console.log(`  Visitors ${users}   Sessions ${sessions}   Page views ${views}`)
console.log(`  Shares   ${shareTotal} (incl. links only shown)${users ? `   (${(shareTotal / users).toFixed(2)} per visitor)` : ''}`)
for (const [method, n] of shares.sort((a, b) => b[1] - a[1])) console.log(`    ${method.padEnd(14)} ${n}`)
const ev = Object.fromEntries(events.map(([e, n, u]) => [e, { n, u }]))
console.log('\n  Gift loop                    events  people')
// "link_shown" = sharing failed and the link was only displayed: not a confirmed send.
const confirmed = shares.filter(([m]) => m !== 'link_shown').reduce((n, r) => n + r[1], 0)
if (ev.share && shares.some(([m]) => m !== '(all)')) ev.share = { n: confirmed, u: ev.share.u }
for (const [e, label] of FUNNEL) console.log(`    ${label.padEnd(26)} ${String(ev[e]?.n ?? 0).padStart(6)}  ${String(ev[e]?.u ?? 0).padStart(6)}`)
const lockedViews = giftViews.find(([v]) => v === 'yes')?.[1]
if (lockedViews) console.log(`    ${'  (opened while locked)'.padEnd(26)} ${String(lockedViews).padStart(6)}`)
const sent = ev.share?.n ?? 0
const opened = ev.gift_view?.u ?? 0
const makers = ev.create_start?.u ?? 0
const rep = replies.find(([src]) => src === 'send_back')
if (replies.length) console.log(`    ${'Sent one back'.padEnd(26)} ${String(rep?.[1] ?? 0).padStart(6)}  ${String(rep?.[2] ?? 0).padStart(6)}`)
if (makers) console.log(`    → each maker sends ${(sent / makers).toFixed(2)} links; ${opened ? ((ev.send_back?.u ?? 0) / opened * 100).toFixed(0) : 0}% of recipients tap "make one back"${rep && opened ? `, ${((rep[2] / opened) * 100).toFixed(0)}% send it` : ''}`)
if (daily.length) {
  console.log('\n  Shares by day')
  for (const [d, , n] of daily.sort()) console.log(`    ${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}  ${n}`)
}
console.log('\n  Realtime (last 30 min)')
if (!live.length) console.log('    (no activity)')
for (const [ev, n] of live.sort((a, b) => b[1] - a[1])) console.log(`    ${ev.padEnd(16)} ${n}`)
console.log()
