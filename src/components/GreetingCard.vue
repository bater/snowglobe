<script setup lang="ts">
import type { SceneConfig } from '../schema/scene'
defineProps<{ greeting: SceneConfig['greeting'] }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <div class="greeting-card" role="dialog">
    <button class="x" aria-label="close" @click="$emit('close')">✕</button>
    <div class="card-deco">✦ Merry Christmas ✦</div>
    <p v-if="greeting.to" class="card-to">{{ greeting.to }},</p>
    <!-- Rendered as text (Vue escapes it) — never v-html: messages are untrusted. -->
    <p class="card-msg">{{ greeting.message }}</p>
    <p v-if="greeting.from" class="card-from">— {{ greeting.from }}</p>
  </div>
</template>
