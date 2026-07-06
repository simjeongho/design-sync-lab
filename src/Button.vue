<script setup>
defineProps({
  label: { type: String, default: 'Button' }
})
</script>

<template>
  <button class="mds-button">
    <!--
      ┌─────────────────────────── TRACER ───────────────────────────┐
      │ This visible string is the experiment's observable marker.    │
      │ Protocol: build FIRST with "BUILT-v1", then edit the string   │
      │ below to "SRC-v2" WITHOUT rebuilding. See README §Stage 3.    │
      └───────────────────────────────────────────────────────────────┘
    -->
    <span class="mds-tracer">[TRACER:BUILT-v1]</span>
    <slot>{{ label }}</slot>
  </button>
</template>

<style scoped>
.mds-button {
  font-family: system-ui, -apple-system, sans-serif;
  padding: 8px 16px;
  border: 1px solid #2563eb;
  background: #2563eb;
  color: #ffffff;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  line-height: 1.2;
}
.mds-tracer {
  font-weight: 700;
  margin-right: 6px;
  color: #fde047;
  font-family: ui-monospace, monospace;
}
</style>
