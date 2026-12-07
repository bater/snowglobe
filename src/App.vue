<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import EditorPanel from './components/EditorPanel.vue'
import GreetingCard from './components/GreetingCard.vue'
import { MusicBox } from './audio/musicBox'
import { lang, setLang, t, type Lang } from './i18n'
import { defaultConfig, type SceneConfig } from './schema/scene'
import { SnowglobeRenderer, type Quality } from './scene/renderer'
import { backupDraft, keepGift, listKept, loadDraft, remix, removeKept, saveDraft, type KeptGift } from './share/library'
import { loadShare, readShareRef, saveShare } from './share/store'
import { track } from './analytics'

type Mode = 'loading' | 'editor' | 'viewer' | 'error'

const params = new URLSearchParams(location.search)
const tParam = Number(params.get('t'))
// Visual-regression capture: freeze time (clamped so a crafted URL can't hang the tab).
const fixedTime = params.has('t') && Number.isFinite(tParam) ? Math.min(60, Math.max(0, tParam)) : undefined
const ogMode = params.has('og') // renders the social preview image (see scripts/capture.sh)
const isTouch = matchMedia('(pointer: coarse)').matches
const quality = ref<Quality>((params.get('quality') as Quality) || (localStorage.getItem('snowglobe:quality') as Quality) || (isTouch ? 'performance' : 'high'))

const stage = ref<HTMLDivElement>()
const renderer = shallowRef<SnowglobeRenderer>()
const music = new MusicBox()
const playing = ref(false)

const mode = ref<Mode>('loading')
// Capture mode ignores the local draft so screenshots don't depend on the browser profile.
const config = ref<SceneConfig>((fixedTime === undefined && loadDraft()) || defaultConfig())
// JSON round-trip, not structuredClone: Vue can leave reactive proxies nested inside raw objects
// (e.g. after `accessories = [...list, x]`), and structuredClone throws DataCloneError on them.
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x))
const received = shallowRef<SceneConfig | null>(null) // the gift being viewed
const preview = ref(false) // sender previewing their own gift
const opened = ref(false)
const showCard = ref(false)
const kept = ref(false)
const busy = ref(false)
const toast = ref('')
const panelOpen = ref(!isTouch)
const keptList = ref<KeptGift[]>(listKept())
const showKept = ref(false)

const active = computed(() => (mode.value === 'viewer' ? received.value : config.value))

let toastTimer = 0
function say(msg: string) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (toast.value = ''), 3200)
}

const webglFailed = ref(false)

/** Canonical key for a gift (ignores fbclid/utm and other tracking params). */
function giftKey(): string {
  const ref_ = readShareRef()
  if (!ref_) return location.href
  return ref_.kind === 'remote' ? `${location.origin}${location.pathname}?g=${ref_.id}` : `${location.origin}${location.pathname}#d=${ref_.data}`
}

function onHashChange() {
  // Pasting another gift link into the same tab is a fragment-only navigation.
  if (readShareRef()) location.reload()
}

onMounted(async () => {
  try {
    renderer.value = new SnowglobeRenderer(stage.value!, { quality: quality.value, fixedTime, autoRotate: fixedTime === undefined })
  } catch (e) {
    console.error('[webgl] unavailable', e)
    webglFailed.value = true // still show the gift + card without 3D
  }
  music.onNote = () => renderer.value?.pulse()
  window.addEventListener('devicemotion', onMotion)
  window.addEventListener('hashchange', onHashChange)
  window.addEventListener('resize', onResize)

  const ref_ = readShareRef()
  if (ref_) {
    const cfg = await loadShare(ref_)
    if (cfg) {
      received.value = cfg
      mode.value = 'viewer'
      kept.value = listKept().some((g) => g.url === giftKey())
    } else mode.value = 'error'
  } else mode.value = 'editor'
  if (fixedTime !== undefined) opened.value = showCard.value = true
})

onBeforeUnmount(() => {
  window.removeEventListener('devicemotion', onMotion)
  window.removeEventListener('hashchange', onHashChange)
  window.removeEventListener('resize', onResize)
  music.stop()
  renderer.value?.dispose()
})

watch(
  active,
  (cfg) => {
    if (!cfg) return
    renderer.value?.apply(cfg)
    music.setTrack(cfg.music.trackId)
    music.setVolume(cfg.music.volume)
  },
  { deep: true },
)
watch(renderer, (r) => active.value && r?.apply(active.value))
// Keep the globe visible beside (desktop) or above (phone) the editor panel.
const vw = ref(window.innerWidth)
const vh = ref(window.innerHeight)
function onResize() {
  vw.value = window.innerWidth
  vh.value = window.innerHeight
}
watch(
  [renderer, () => mode.value === 'editor', panelOpen, vw, vh],
  ([r, editing, open]) => {
    if (!r) return
    if (ogMode) return r.setInsets(0, 0, 560)
    const phone = vw.value <= 720
    if (!editing) r.setInsets(0, 0)
    else if (phone) r.setInsets(0, open ? Math.min(vh.value * 0.52, 520) - 40 : 40)
    else r.setInsets(open ? 396 : 0, 0)
  },
  { immediate: true },
)

let draftTimer = 0
watch(
  config,
  (cfg) => {
    clearTimeout(draftTimer)
    draftTimer = window.setTimeout(() => saveDraft(cfg), 300)
  },
  { deep: true },
)

watch(quality, (q) => {
  localStorage.setItem('snowglobe:quality', q)
  renderer.value?.setQuality(q)
})

// ── Audio ──
async function toggleMusic() {
  if (playing.value) {
    music.stop()
    playing.value = false
  } else {
    void requestMotion() // iOS needs a user gesture; lets creators shake the phone too
    playing.value = true
    playing.value = await music.play(active.value?.music.trackId).then(() => music.playing, () => false)
  }
}

// ── Shake (button, or physically shaking a phone) ──
let lastShake = 0
function onMotion(e: DeviceMotionEvent) {
  const a = e.accelerationIncludingGravity ?? e.acceleration
  if (!a) return
  const mag = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0)
  const now = performance.now()
  if (mag > 22 && now - lastShake > 800) {
    lastShake = now
    renderer.value?.shake(Math.min(1.6, (mag - 15) / 10))
  }
}
async function requestMotion() {
  const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }
  try {
    await DME.requestPermission?.()
  } catch {
    /* user declined — shake button still works */
  }
}

// ── Recipient flow ──
async function openGift() {
  if (opened.value) return // cover stays clickable during its fade-out
  void requestMotion()
  opened.value = true
  renderer.value?.flyIn()
  // Schedule the card before awaiting audio: a slow mp3 download must not delay it.
  window.setTimeout(() => (showCard.value = true), webglFailed.value ? 300 : 2600)
  playing.value = true
  playing.value = await music.play(active.value?.music.trackId).then(() => music.playing, () => false)
}

function keep() {
  if (!received.value) return
  keepGift(giftKey(), received.value)
  keptList.value = listKept()
  kept.value = true
  say(t('kept'))
}

function goEditor(start?: SceneConfig) {
  music.stop()
  playing.value = false
  if (start) {
    backupDraft(config.value)
    config.value = start
  }
  received.value = null
  preview.value = false
  opened.value = false
  showCard.value = false
  mode.value = 'editor'
  history.replaceState(null, '', location.pathname)
  renderer.value?.resetView()
}

function remixGift() {
  if (received.value) goEditor(remix(received.value))
}

function openKept(g: KeptGift) {
  showKept.value = false
  const u = new URL(g.url)
  if (u.pathname === location.pathname && u.search === location.search) {
    location.hash = u.hash
    location.reload()
  } else location.href = g.url
}
function dropKept(g: KeptGift) {
  removeKept(g.url)
  keptList.value = listKept()
}

// ── Sender flow ──
function startPreview() {
  received.value = clone(config.value)
  preview.value = true
  opened.value = false
  showCard.value = false
  music.stop()
  playing.value = false
  mode.value = 'viewer'
}

async function share() {
  busy.value = true
  try {
    const url = await saveShare(clone(config.value))
    lastLink.value = url // always visible, even if share/clipboard is unavailable (in-app browsers)
    const shareData = { title: 'Snowglobe Studio', text: t('giftFor'), url }
    try {
      if (isTouch && navigator.share) {
        await navigator.share(shareData)
        track('share', { method: 'native_share' })
      } else {
        await navigator.clipboard.writeText(url)
        track('share', { method: 'copy_link' })
        say(t('linkReady'))
      }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') {
        // Link is still shown on screen for manual copying.
        track('share', { method: 'manual_copy' })
        say(t('copyManually'))
      }
    }
  } catch (e) {
    console.error(e)
    say(t('shareFailed'))
  } finally {
    busy.value = false
  }
}
const lastLink = ref('')

async function copyJson() {
  try {
    await navigator.clipboard.writeText(JSON.stringify(config.value, null, 2))
    say(t('copied'))
  } catch {
    say(t('copyManually'))
  }
}

const giftTitle = computed(() =>
  received.value?.greeting.to ? t('giftForName', { name: received.value.greeting.to }) : t('giftFor'),
)
</script>

<template>
  <div class="app" :class="[mode, { 'panel-open': panelOpen && mode === 'editor', touch: isTouch, og: ogMode }]" :lang="lang">
    <div ref="stage" class="stage" />

    <div v-if="ogMode" class="og-text">
      <div class="logo">Snowglobe <em>Studio</em></div>
      <h1>Someone made a<br />Christmas gift<br />for you.</h1>
      <p>Open your little world of Christmas magic ✨</p>
    </div>

    <header class="brand">
      <div class="logo">Snowglobe <em>Studio</em></div>
      <div class="tag">{{ t('tagline') }}</div>
    </header>

    <div class="top-right">
      <button v-if="keptList.length" class="chip" @click="showKept = true">🎁 {{ keptList.length }}</button>
    </div>

    <!-- Editor -->
    <template v-if="mode === 'editor'">
      <EditorPanel
        v-model="config"
        v-model:quality="quality"
        :open="panelOpen"
        :busy="busy"
        :last-link="lastLink"
        @toggle="panelOpen = !panelOpen"
        @share="share"
        @preview="startPreview"
        @copy-json="copyJson"
      />
    </template>

    <!-- Viewer: wrapped gift -->
    <transition name="fade">
      <div v-if="mode === 'viewer' && !opened" class="gift-cover" @click="openGift">
        <div class="ribbon-v" />
        <div class="ribbon-h" />
        <div class="gift-inner">
          <div class="bow">🎀</div>
          <h1>{{ giftTitle }}</h1>
          <p v-if="received?.greeting.from" class="from">{{ t('fromLabel', { name: received.greeting.from }) }}</p>
          <button class="primary big" @click.stop="openGift">{{ t('openGift') }}</button>
          <p class="hint">🔊 {{ t('tapHint') }}</p>
        </div>
      </div>
    </transition>

    <transition name="card">
      <GreetingCard v-if="mode === 'viewer' && showCard && received" :greeting="received.greeting" @close="showCard = false" />
    </transition>

    <div v-if="mode === 'viewer' && opened" class="viewer-actions">
      <template v-if="preview">
        <button class="primary" @click="goEditor()">← {{ t('backToEditor') }}</button>
      </template>
      <template v-else>
        <button class="primary" @click="remixGift">✨ {{ t('remix') }}</button>
        <button :disabled="kept" @click="keep">{{ kept ? '✓ ' + t('kept') : '♡ ' + t('keep') }}</button>
        <button @click="goEditor()">{{ t('makeOwn') }}</button>
      </template>
    </div>

    <!-- Always-available scene controls -->
    <div class="dock" :class="{ 'over-cover': mode === 'viewer' && !opened }">
      <!-- Language: a native <select> laid invisibly over a globe button, so phones get their own picker. -->
      <label class="dock-btn lang-btn" title="Language">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9M12 3C9.4 5.6 8.2 8.6 8.2 12s1.2 6.4 3.8 9" />
        </svg>
        <select :value="lang" aria-label="Language" @change="setLang(($event.target as HTMLSelectElement).value as Lang)">
          <option value="en">English</option>
          <option value="zh-TW">繁體中文</option>
          <option value="ja">日本語</option>
        </select>
      </label>
      <template v-if="mode === 'editor' || (mode === 'viewer' && opened)">
        <button :title="playing ? t('pause') : t('play')" @click="toggleMusic">{{ playing ? '❚❚' : '♪' }}</button>
        <button :title="t('shake')" @click="renderer?.shake(1.2)">❄︎</button>
        <button title="Reset view" @click="renderer?.resetView()">⟲</button>
        <button v-if="mode === 'viewer' && !showCard" :title="t('card')" @click="showCard = true">✉︎</button>
      </template>
    </div>

    <div v-if="mode === 'error'" class="center-msg">
      <p>{{ t('loadFail') }}</p>
      <button class="primary" @click="goEditor()">{{ t('makeOwn') }}</button>
    </div>
    <div v-if="mode === 'loading'" class="center-msg">❄︎</div>
    <div v-if="webglFailed && mode === 'editor'" class="center-msg">{{ t('noWebgl') }}</div>

    <!-- Kept gifts -->
    <div v-if="showKept" class="modal" @click.self="showKept = false">
      <div class="sheet">
        <h2>{{ t('received') }}</h2>
        <ul>
          <li v-for="g in keptList" :key="g.url">
            <span>🎁 {{ g.from || '—' }} <small>{{ new Date(g.savedAt).toLocaleDateString() }}</small></span>
            <span>
              <button @click="openKept(g)">{{ t('open') }}</button>
              <button @click="goEditor(remix(clone(g.config))); showKept = false">✨</button>
              <button @click="dropKept(g)">✕</button>
            </span>
          </li>
        </ul>
        <button @click="showKept = false">{{ t('close') }}</button>
      </div>
    </div>

    <transition name="fade"><div v-if="toast" class="toast">{{ toast }}</div></transition>
  </div>
</template>
