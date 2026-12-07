<script setup lang="ts">
import { computed, ref } from 'vue'
import { TRACKS } from '../audio/tracks'
import { t } from '../i18n'
import { CAPACITY, type Accessory, type AccessoryType, type SceneConfig } from '../schema/scene'
import type { Quality } from '../scene/renderer'
import { TEMPLATE_ICONS, TEMPLATE_IDS, type TemplateId } from '../gift/templates'

const cfg = defineModel<SceneConfig>({ required: true })
const quality = defineModel<Quality>('quality', { required: true })
defineProps<{ open: boolean; busy: boolean; lastLink: string }>()
defineEmits<{ toggle: []; share: []; preview: []; copyJson: []; template: [id: TemplateId] }>()

const DEFAULTS: Record<AccessoryType, Accessory> = {
  'christmas-tree': { type: 'christmas-tree', variant: 'classic' },
  train: { type: 'train', variant: 'steam-red', speed: 1 },
  sleigh: { type: 'sleigh', speed: 1 },
  santa: { type: 'santa' },
  reindeer: { type: 'reindeer' },
  'gift-box': { type: 'gift-box' },
  snowman: { type: 'snowman' },
  carousel: { type: 'carousel' },
  cottage: { type: 'cottage' },
  'shooting-star': { type: 'shooting-star' },
  elves: { type: 'elves' },
  penguin: { type: 'penguin' },
}
const items: Array<{ type: AccessoryType; label: () => string; icon: string }> = [
  { type: 'christmas-tree', label: () => t('tree'), icon: '🎄' },
  { type: 'train', label: () => t('train'), icon: '🚂' },
  { type: 'sleigh', label: () => t('sleigh'), icon: '🛷' },
  { type: 'santa', label: () => t('santa'), icon: '🎅' },
  { type: 'reindeer', label: () => t('reindeer'), icon: '🦌' },
  { type: 'gift-box', label: () => t('gifts'), icon: '🎁' },
  { type: 'snowman', label: () => t('snowman'), icon: '⛄' },
  { type: 'carousel', label: () => t('carousel'), icon: '🎠' },
  { type: 'cottage', label: () => t('cottage'), icon: '🏠' },
  { type: 'shooting-star', label: () => t('shootingStar'), icon: '🌠' },
  { type: 'elves', label: () => t('elves'), icon: '🧝' },
  { type: 'penguin', label: () => t('penguin'), icon: '🐧' },
]

const acc = computed(() => cfg.value.scene.accessories)
const has = (type: AccessoryType) => acc.value.some((a) => a.type === type)
// Smaller globes hold fewer pieces; only the large one fits everything.
const cap = computed(() => CAPACITY[cfg.value.scene.globe.size])
const full = computed(() => acc.value.length >= cap.value)
const swaps = (type: AccessoryType) => Boolean(EXCLUSIVE[type] && has(EXCLUSIVE[type]!))
const capHint = ref(false)
let capTimer: ReturnType<typeof setTimeout> | undefined
function toggle(type: AccessoryType) {
  const list = cfg.value.scene.accessories
  if (has(type)) {
    cfg.value.scene.accessories = list.filter((a) => a.type !== type)
    capHint.value = false
    return
  }
  if (full.value && !swaps(type)) {
    capHint.value = true
    clearTimeout(capTimer)
    capTimer = setTimeout(() => (capHint.value = false), 3500)
    return
  }
  // Train and sleigh share the circular route: picking one removes the other (keeping its speed).
  const rival = EXCLUSIVE[type]
  const prev = rival && list.find((a) => a.type === rival)
  const added = structuredClone(DEFAULTS[type])
  if (prev && 'speed' in prev && 'speed' in added) added.speed = prev.speed
  cfg.value.scene.accessories = [...list.filter((a) => a.type !== rival), added]
}
const tree = computed(() => acc.value.find((a) => a.type === 'christmas-tree') as Extract<Accessory, { type: 'christmas-tree' }> | undefined)
const EXCLUSIVE: Partial<Record<AccessoryType, AccessoryType>> = { train: 'sleigh', sleigh: 'train' }
const train = computed(() => acc.value.find((a) => a.type === 'train') as Extract<Accessory, { type: 'train' }> | undefined)
const sleigh = computed(() => acc.value.find((a) => a.type === 'sleigh') as Extract<Accessory, { type: 'sleigh' }> | undefined)

// "Open on Christmas" only makes sense before Christmas; from Dec 26 it would mean a year's wait.
const lockSeason = new Date() < new Date(new Date().getFullYear(), 11, 26)

const reshuffle = () => (cfg.value.scene.seed = Math.floor(Math.random() * 2 ** 31))
</script>

<template>
  <aside class="panel" :class="{ open }">
    <button class="panel-handle" @click="$emit('toggle')">
      <span class="grip" />
      <span>{{ open ? '▾' : '▴' }} Snowglobe <em>Studio</em></span>
    </button>
    <div class="panel-body">
      <section>
        <h3>{{ t('quickStart') }}</h3>
        <div class="templates">
          <button v-for="id in TEMPLATE_IDS" :key="id" @click="$emit('template', id)">
            <span class="ico">{{ TEMPLATE_ICONS[id] }}</span>{{ t(`tpl_${id}`) }}
          </button>
        </div>
      </section>

      <section>
        <h3>{{ t('globe') }}</h3>
        <div class="seg">
          <button
            v-for="s in ['small', 'medium', 'large'] as const"
            :key="s"
            :class="{ on: cfg.scene.globe.size === s }" :aria-pressed="cfg.scene.globe.size === s"
            :disabled="acc.length > CAPACITY[s]"
            :title="acc.length > CAPACITY[s] ? t('sizeFull') : ''"
            @click="cfg.scene.globe.size = s"
          >
            {{ t(s) }} <small class="cap">≤{{ CAPACITY[s] }}</small>
          </button>
        </div>
        <div class="seg">
          <button :class="{ on: cfg.scene.environment.lighting === 'day' }" :aria-pressed="cfg.scene.environment.lighting === 'day'" @click="cfg.scene.environment.lighting = 'day'">☀︎ {{ t('day') }}</button>
          <button :class="{ on: cfg.scene.environment.lighting === 'winter-night' }" :aria-pressed="cfg.scene.environment.lighting === 'winter-night'" @click="cfg.scene.environment.lighting = 'winter-night'">☾ {{ t('night') }}</button>
        </div>
        <label class="row">
          <span>{{ t('snow') }}</span>
          <input v-model.number="cfg.scene.environment.snowIntensity" type="range" min="0" max="1" step="0.05" />
          <output>{{ Math.round(cfg.scene.environment.snowIntensity * 100) }}%</output>
        </label>
        <div class="seg">
          <button
            v-for="v in ['soft', 'crystal', 'glitter'] as const"
            :key="v"
            :class="{ on: (cfg.scene.environment.snowStyle ?? 'soft') === v }" :aria-pressed="(cfg.scene.environment.snowStyle ?? 'soft') === v"
            @click="cfg.scene.environment.snowStyle = v"
          >{{ { soft: '•', crystal: '❄︎', glitter: '✦' }[v] }} {{ t(`snow_${v}`) }}</button>
        </div>
      </section>

      <section>
        <h3>{{ t('base') }}</h3>
        <div class="swatches">
          <button v-for="b in ['wood', 'red', 'gold'] as const" :key="b" :class="['sw', b, { on: cfg.scene.base.style === b }]" :aria-pressed="cfg.scene.base.style === b" :title="t(b)" @click="cfg.scene.base.style = b">
            <i /> {{ t(b) }}
          </button>
        </div>
        <label class="field">
          <span>{{ t('engraving') }}</span>
          <input v-model="cfg.scene.base.engraving" maxlength="32" />
        </label>
      </section>

      <section>
        <h3>
          {{ t('scene') }} <button class="link" @click="reshuffle">⟳ {{ t('reshuffle') }}</button>
          <span class="count" :class="{ full }">{{ acc.length }}/{{ cap }}</span>
        </h3>
        <div class="toggles">
          <button
            v-for="it in items"
            :key="it.type"
            :class="{ on: has(it.type), blocked: full && !has(it.type) && !swaps(it.type) }"
            :aria-pressed="has(it.type)"
            @click="toggle(it.type)"
          >
            <span class="ico">{{ it.icon }}</span>{{ it.label() }}
          </button>
        </div>
        <p v-if="capHint" class="cap-hint">🧺 {{ t('capHint', { n: String(cap) }) }}</p>
        <div v-if="tree" class="seg small">
          <button v-for="v in ['classic', 'snowy', 'pine'] as const" :key="v" :class="{ on: tree.variant === v }" :aria-pressed="tree.variant === v" @click="tree.variant = v">{{ t(v) }}</button>
        </div>
        <template v-if="train">
          <div class="seg small">
            <button :class="{ on: train.variant === 'steam-red' }" :aria-pressed="train.variant === 'steam-red'" @click="train.variant = 'steam-red'">🔴 Red</button>
            <button :class="{ on: train.variant === 'steam-green' }" :aria-pressed="train.variant === 'steam-green'" @click="train.variant = 'steam-green'">🟢 Green</button>
          </div>
          <label class="row">
            <span>{{ t('trainSpeed') }}</span>
            <input v-model.number="train.speed" type="range" min="0.2" max="3" step="0.1" />
            <output>{{ train.speed.toFixed(1) }}×</output>
          </label>
        </template>
        <label v-if="sleigh" class="row">
          <span>{{ t('trainSpeed') }}</span>
          <input v-model.number="sleigh.speed" type="range" min="0.2" max="3" step="0.1" />
          <output>{{ sleigh.speed.toFixed(1) }}×</output>
        </label>
      </section>

      <section>
        <h3>{{ t('music') }}</h3>
        <select v-model="cfg.music.trackId" class="select">
          <option v-for="tr in TRACKS" :key="tr.id" :value="tr.id">{{ tr.title }}</option>
        </select>
        <label class="row">
          <span>{{ t('volume') }}</span>
          <input v-model.number="cfg.music.volume" type="range" min="0" max="1" step="0.05" />
          <output>{{ Math.round(cfg.music.volume * 100) }}</output>
        </label>
      </section>

      <section id="card-section">
        <h3>{{ t('greeting') }}</h3>
        <div class="two">
          <label class="field"><span>{{ t('to') }}</span><input v-model="cfg.greeting.to" maxlength="40" /></label>
          <label class="field"><span>{{ t('from') }}</span><input id="from-input" v-model="cfg.greeting.from" maxlength="40" /></label>
        </div>
        <label class="field">
          <span>{{ t('message') }} <small>{{ cfg.greeting.message.length }}/280</small></span>
          <textarea v-model="cfg.greeting.message" maxlength="280" rows="3" />
        </label>
        <div v-if="lockSeason" class="field" role="group" aria-labelledby="open-on-label">
          <span id="open-on-label">🔒 {{ t('openOn') }}</span>
          <div class="seg small">
            <button
              v-for="o in [undefined, 'eve', 'day'] as const"
              :key="o ?? 'any'"
              :class="{ on: cfg.greeting.openOn === o }" :aria-pressed="cfg.greeting.openOn === o"
              @click="cfg.greeting.openOn = o"
            >{{ t(o === 'eve' ? 'openEve' : o === 'day' ? 'openDay' : 'openAny') }}</button>
          </div>
        </div>
      </section>

      <section class="actions">
        <button class="primary big" :disabled="busy" @click="$emit('share')">🎁 {{ busy ? t('sharing') : t('share') }}</button>
        <input v-if="lastLink" class="link-out" :value="lastLink" readonly @focus="($event.target as HTMLInputElement).select()" />
        <div class="two">
          <button @click="$emit('preview')">👀 {{ t('preview') }}</button>
          <button @click="$emit('copyJson')">{ } {{ t('copyJson') }}</button>
        </div>
        <label class="row">
          <span>{{ t('quality') }}</span>
          <div class="seg small grow">
            <button :class="{ on: quality === 'high' }" :aria-pressed="quality === 'high'" @click="quality = 'high'">{{ t('high') }}</button>
            <button :class="{ on: quality === 'performance' }" :aria-pressed="quality === 'performance'" @click="quality = 'performance'">{{ t('performance') }}</button>
          </div>
        </label>
      </section>
    </div>
  </aside>
</template>
